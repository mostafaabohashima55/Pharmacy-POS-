using Pharmacy.Models.DTOs;

namespace Pharmacy.Services
{
    public interface IReportService
    {
        Task<SalesReportDto> GetDailySalesReportAsync(DateTime date);
        Task<SalesReportDto> GetMonthlySalesReportAsync(int year, int month);
        Task<List<BestSellingProductDto>> GetBestSellingProductsAsync(int top = 10);
        Task<List<LowStockProductDto>> GetLowStockProductsAsync(int threshold = 5);
    }
}
