using Microsoft.EntityFrameworkCore;
using Pharmacy.Data;
using Pharmacy.Models;
using Pharmacy.Models.DTOs;

namespace Pharmacy.Services
{
    public class PurchaseService : IPurchaseService
    {
        private readonly PharmacyContext _context;

        public PurchaseService(PharmacyContext context)
        {
            _context = context;
        }

        public async Task<ServiceResult<Purchase>> CreatePurchaseAsync(CreatePurchaseRequest request)
        {
            var supplier = await _context.Suppliers.FindAsync(request.SupplierId);
            if (supplier == null)
                return ServiceResult<Purchase>.Fail("Supplier not found.");

            if (request.Lines == null || !request.Lines.Any())
                return ServiceResult<Purchase>.Fail("At least one purchase line is required.");

            foreach (var line in request.Lines)
            {
                if (line.Quantity < 1)
                    return ServiceResult<Purchase>.Fail("Purchase quantity must be at least 1.");

                if (line.UnitCost <= 0)
                    return ServiceResult<Purchase>.Fail("Unit cost must be greater than zero.");

                var productExists = await _context.Products.AnyAsync(p => p.Id == line.ProductId);
                if (!productExists)
                    return ServiceResult<Purchase>.Fail($"Product {line.ProductId} not found.");
            }

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var purchase = new Purchase
                {
                    SupplierId = request.SupplierId,
                    PurchaseDate = DateTime.UtcNow,
                    TotalCost = 0
                };

                _context.Purchases.Add(purchase);
                await _context.SaveChangesAsync();

                decimal totalCost = 0;

                foreach (var line in request.Lines)
                {
                    var product = await _context.Products.FindAsync(line.ProductId);
                    if (product == null)
                        throw new InvalidOperationException($"Product {line.ProductId} not found.");

                    var lineCost = line.UnitCost * line.Quantity;

                    _context.PurchaseDetails.Add(new PurchaseDetail
                    {
                        PurchaseId = purchase.Id,
                        ProductId = line.ProductId,
                        Quantity = line.Quantity,
                        UnitCost = line.UnitCost
                    });

                    product.Quantity += line.Quantity;

                    product.BuyPrice = line.UnitCost;

                    totalCost += lineCost;
                }

                purchase.TotalCost = totalCost;
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                var result = await _context.Purchases
                    .Include(p => p.Supplier)
                    .Include(p => p.PurchaseDetails)
                    .ThenInclude(pd => pd.Product)
                    .FirstAsync(p => p.Id == purchase.Id);

                return ServiceResult<Purchase>.Ok(result);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return ServiceResult<Purchase>.Fail(ex.Message);
            }
        }
    }
}
