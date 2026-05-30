using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Pharmacy.Data;
using Pharmacy.Models.DTOs;
using Pharmacy.Services;

namespace Pharmacy.Controllers.Api
{
    [Authorize]
    [ApiController]
    [Route("api/purchases")]
    public class PurchasesApiController : ControllerBase
    {
        private readonly PharmacyContext _context;
        private readonly IPurchaseService _purchaseService;

        public PurchasesApiController(PharmacyContext context, IPurchaseService purchaseService)
        {
            _context = context;
            _purchaseService = purchaseService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var purchases = await _context.Purchases
                .Include(p => p.Supplier)
                .Include(p => p.PurchaseDetails)
                .ThenInclude(pd => pd.Product)
                .OrderByDescending(p => p.PurchaseDate)
                .ToListAsync();

            return Ok(purchases.Select(PurchaseDto.FromEntity));
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var purchase = await _context.Purchases
                .Include(p => p.Supplier)
                .Include(p => p.PurchaseDetails)
                .ThenInclude(pd => pd.Product)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (purchase == null)
                return NotFound();

            return Ok(PurchaseDto.FromEntity(purchase));
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreatePurchaseRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _purchaseService.CreatePurchaseAsync(request);
            if (!result.Success)
                return BadRequest(new { message = result.ErrorMessage });

            return Ok(new
            {
                success = true,
                purchase = PurchaseDto.FromEntity(result.Data!)
            });
        }
    }
}
