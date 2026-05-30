using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pharmacy.Helpers;
using Pharmacy.Models.DTOs;
using Pharmacy.Services;

namespace Pharmacy.Controllers.Api
{
    [Authorize]
    [ApiController]
    [Route("api/cart")]
    public class CartApiController : ControllerBase
    {
        private readonly ICartService _cartService;
        private readonly IOrderService _orderService;

        public CartApiController(ICartService cartService, IOrderService orderService)
        {
            _cartService = cartService;
            _orderService = orderService;
        }

        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            var items = await _cartService.GetCartItemsAsync();
            return Ok(items.Select(CartItemDto.FromEntity));
        }

        [HttpPost("add")]
        public async Task<IActionResult> AddToCart([FromBody] AddToCartRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _cartService.AddToCartAsync(request.ProductId, request.Quantity);
            if (!result.Success)
                return BadRequest(new { message = result.ErrorMessage });

            return Ok(CartItemDto.FromEntity(result.Data!));
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Remove(int id)
        {
            var result = await _cartService.RemoveFromCartAsync(id);
            if (!result.Success)
                return NotFound(new { message = result.ErrorMessage });

            return NoContent();
        }

        [HttpPut("{id:int}/quantity")]
        public async Task<IActionResult> UpdateQuantity(int id, [FromBody] UpdateCartQuantityRequest request)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _cartService.UpdateQuantityAsync(id, request.Quantity);
            if (!result.Success)
                return BadRequest(new { message = result.ErrorMessage });

            return Ok(CartItemDto.FromEntity(result.Data!));
        }

        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout()
        {
            var userId = UserClaimsHelper.GetUserId(User);
            if (userId == null)
                return Unauthorized(new { message = "User is not authenticated." });

            var result = await _orderService.CheckoutAsync(userId.Value);
            if (!result.Success)
                return BadRequest(new { message = result.ErrorMessage });

            var order = result.Data!;
            return Ok(new
            {
                success = true,
                orderId = order.Id,
                id = order.Id,
                totalAmount = order.TotalAmount
            });
        }
    }
}
