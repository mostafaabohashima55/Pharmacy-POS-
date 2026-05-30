using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pharmacy.Services;

namespace Pharmacy.Controllers.Api
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ReportsController : ControllerBase
    {
        private readonly IReportService _reportService;

        public ReportsController(IReportService reportService)
        {
            _reportService = reportService;
        }

        [HttpGet("daily-sales")]
        public async Task<IActionResult> DailySales([FromQuery] DateTime? date)
        {
            var reportDate = (date ?? DateTime.UtcNow).Date;
            var report = await _reportService.GetDailySalesReportAsync(reportDate);
            return Ok(report);
        }

        [HttpGet("monthly-sales")]
        public async Task<IActionResult> MonthlySales([FromQuery] int? year, [FromQuery] int? month)
        {
            var reportYear = year ?? DateTime.UtcNow.Year;
            var reportMonth = month ?? DateTime.UtcNow.Month;

            if (reportMonth < 1 || reportMonth > 12)
                return BadRequest(new { message = "Month must be between 1 and 12." });

            var report = await _reportService.GetMonthlySalesReportAsync(reportYear, reportMonth);
            return Ok(report);
        }

        [HttpGet("best-selling")]
        public async Task<IActionResult> BestSelling([FromQuery] int top = 10)
        {
            if (top < 1)
                return BadRequest(new { message = "Top must be at least 1." });

            var products = await _reportService.GetBestSellingProductsAsync(top);
            return Ok(products);
        }

        [HttpGet("low-stock")]
        public async Task<IActionResult> LowStock([FromQuery] int threshold = 5)
        {
            if (threshold < 0)
                return BadRequest(new { message = "Threshold cannot be negative." });

            var products = await _reportService.GetLowStockProductsAsync(threshold);
            return Ok(products);
        }
    }
}
