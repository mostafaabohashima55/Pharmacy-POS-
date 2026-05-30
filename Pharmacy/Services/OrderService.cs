using Microsoft.EntityFrameworkCore;
using Pharmacy.Data;
using Pharmacy.Models;
using Pharmacy.Models.Enums;

namespace Pharmacy.Services
{
    public class OrderService : IOrderService
    {
        private readonly PharmacyContext _context;

        public OrderService(PharmacyContext context)
        {
            _context = context;
        }

        public async Task<ServiceResult<Order>> CheckoutAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                return ServiceResult<Order>.Fail("User not found.");

            var cartItems = await _context.CartItems
                .Include(c => c.Product)
                .ToListAsync();

            if (!cartItems.Any())
                return ServiceResult<Order>.Fail("Cart is empty.");

            foreach (var item in cartItems)
            {
                if (item.Product == null)
                    return ServiceResult<Order>.Fail($"Product {item.ProductId} not found.");

                if (item.Product.Quantity <= 0)
                    return ServiceResult<Order>.Fail($"Cannot sell '{item.Product.Name}' — out of stock.");

                if (item.Quantity > item.Product.Quantity)
                    return ServiceResult<Order>.Fail(
                        $"Insufficient stock for '{item.Product.Name}'. Available: {item.Product.Quantity}.");
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var order = new Order
                {
                    UserId = userId,
                    OrderDate = DateTime.UtcNow,
                    Status = OrderStatus.Completed,
                    TotalAmount = 0
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                decimal total = 0;

                foreach (var item in cartItems)
                {
                    var product = await _context.Products
                        .FirstOrDefaultAsync(p => p.Id == item.ProductId);

                    if (product == null)
                        throw new InvalidOperationException($"Product {item.ProductId} not found.");

                    if (product.Quantity < item.Quantity)
                        throw new InvalidOperationException(
                            $"Insufficient stock for '{product.Name}'. Available: {product.Quantity}.");

                    var unitPrice = product.Price;
                    var subTotal = unitPrice * item.Quantity;

                    _context.OrderDetails.Add(new OrderDetail
                    {
                        OrderId = order.Id,
                        ProductId = product.Id,
                        Quantity = item.Quantity,
                        UnitPrice = unitPrice,
                        SubTotal = subTotal
                    });

                    product.Quantity -= item.Quantity;
                    if (product.Quantity < 0)
                        throw new InvalidOperationException("Stock cannot go negative.");

                    total += subTotal;
                }

                order.TotalAmount = total;
                _context.CartItems.RemoveRange(cartItems);

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                var completedOrder = await _context.Orders
                    .AsNoTracking()
                    .FirstAsync(o => o.Id == order.Id);

                return ServiceResult<Order>.Ok(completedOrder);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return ServiceResult<Order>.Fail(ex.Message);
            }
        }
    }
}
