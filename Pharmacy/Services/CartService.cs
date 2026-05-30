using Microsoft.EntityFrameworkCore;
using Pharmacy.Data;
using Pharmacy.Models;

namespace Pharmacy.Services
{
    public class CartService : ICartService
    {
        private readonly PharmacyContext _context;

        public CartService(PharmacyContext context)
        {
            _context = context;
        }

        public async Task<ServiceResult<CartItem>> AddToCartAsync(int productId, int quantity = 1)
        {
            if (quantity < 1)
                return ServiceResult<CartItem>.Fail("Quantity must be at least 1.");

            var product = await _context.Products.FindAsync(productId);
            if (product == null)
                return ServiceResult<CartItem>.Fail("Product not found.");

            if (product.Quantity <= 0)
                return ServiceResult<CartItem>.Fail("Product is out of stock.");

            var existingItem = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.ProductId == productId);

            var newTotalQuantity = (existingItem?.Quantity ?? 0) + quantity;
            if (newTotalQuantity > product.Quantity)
                return ServiceResult<CartItem>.Fail($"Insufficient stock. Available: {product.Quantity}.");

            if (existingItem != null)
            {
                existingItem.Quantity = newTotalQuantity;
            }
            else
            {
                existingItem = new CartItem
                {
                    ProductId = productId,
                    Quantity = quantity
                };
                _context.CartItems.Add(existingItem);
            }

            await _context.SaveChangesAsync();
            await _context.Entry(existingItem).Reference(c => c.Product).LoadAsync();

            return ServiceResult<CartItem>.Ok(existingItem);
        }

        public async Task<ServiceResult> RemoveFromCartAsync(int cartItemId)
        {
            var item = await _context.CartItems.FindAsync(cartItemId);
            if (item == null)
                return ServiceResult.Fail("Cart item not found.");

            _context.CartItems.Remove(item);
            await _context.SaveChangesAsync();
            return ServiceResult.Ok();
        }

        public async Task<ServiceResult<CartItem>> UpdateQuantityAsync(int cartItemId, int quantity)
        {
            if (quantity < 1)
                return ServiceResult<CartItem>.Fail("Quantity must be at least 1.");

            var item = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.Id == cartItemId);

            if (item == null)
                return ServiceResult<CartItem>.Fail("Cart item not found.");

            var product = await _context.Products.FindAsync(item.ProductId);
            if (product == null)
                return ServiceResult<CartItem>.Fail("Product not found.");

            if (product.Quantity <= 0)
                return ServiceResult<CartItem>.Fail("Product is out of stock.");

            if (quantity > product.Quantity)
                return ServiceResult<CartItem>.Fail($"Insufficient stock. Available: {product.Quantity}.");

            item.Quantity = quantity;
            await _context.SaveChangesAsync();
            return ServiceResult<CartItem>.Ok(item);
        }

        public async Task<List<CartItem>> GetCartItemsAsync()
        {
            return await _context.CartItems
                .Include(c => c.Product)
                .OrderBy(c => c.Id)
                .ToListAsync();
        }
    }
}
