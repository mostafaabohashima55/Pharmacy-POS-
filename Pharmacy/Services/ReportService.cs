using Microsoft.EntityFrameworkCore;
using Pharmacy.Data;
using Pharmacy.Models.DTOs;
using Pharmacy.Models.Enums;

namespace Pharmacy.Services
{
    public class ReportService : IReportService
    {
        private readonly PharmacyContext _context;

        public ReportService(PharmacyContext context)
        {
            _context = context;
        }

        public async Task<SalesReportDto> GetDailySalesReportAsync(DateTime date)
        {
            var start = date.Date;
            var end = start.AddDays(1);

            return await BuildSalesReportAsync(start, end);
        }

        public async Task<SalesReportDto> GetMonthlySalesReportAsync(int year, int month)
        {
            if (month < 1 || month > 12)
                throw new ArgumentOutOfRangeException(nameof(month), "Month must be between 1 and 12.");

            var start = new DateTime(year, month, 1);
            var end = start.AddMonths(1);

            return await BuildSalesReportAsync(start, end);
        }

        public async Task<List<BestSellingProductDto>> GetBestSellingProductsAsync(int top = 10)
        {
            if (top < 1)
                top = 10;

            return await _context.OrderDetails
                .Where(od => od.Order!.Status == OrderStatus.Completed)
                .GroupBy(od => new { od.ProductId, od.Product!.Name })
                .Select(g => new BestSellingProductDto
                {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.Name,
                    TotalQuantitySold = g.Sum(od => od.Quantity),
                    TotalRevenue = g.Sum(od => od.SubTotal)
                })
                .OrderByDescending(x => x.TotalQuantitySold)
                .Take(top)
                .ToListAsync();
        }

        public async Task<List<LowStockProductDto>> GetLowStockProductsAsync(int threshold = 5)
        {
            return await _context.Products
                .Where(p => p.Quantity < threshold)
                .OrderBy(p => p.Quantity)
                .ThenBy(p => p.Name)
                .Select(p => new LowStockProductDto
                {
                    ProductId = p.Id,
                    ProductName = p.Name,
                    Quantity = p.Quantity,
                    Price = p.Price,
                    ExpiryDate = p.ExpiryDate
                })
                .ToListAsync();
        }

        private async Task<SalesReportDto> BuildSalesReportAsync(DateTime start, DateTime end)
        {
            var orders = await _context.Orders
                .Include(o => o.User)
                .Where(o => o.Status == OrderStatus.Completed
                    && o.OrderDate >= start
                    && o.OrderDate < end)
                .OrderBy(o => o.OrderDate)
                .ToListAsync();

            return new SalesReportDto
            {
                PeriodStart = start,
                PeriodEnd = end,
                OrderCount = orders.Count,
                TotalSales = orders.Sum(o => o.TotalAmount),
                Lines = orders.Select(o => new SalesReportLineDto
                {
                    OrderId = o.Id,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    CashierName = o.User?.Name ?? "Unknown"
                }).ToList()
            };
        }
    }
}
