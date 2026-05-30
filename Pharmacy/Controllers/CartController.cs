using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Pharmacy.Helpers;
using Pharmacy.Models;
using Pharmacy.Services;

namespace Pharmacy.Controllers
{
    [Authorize]
    public class CartController : Controller
    {
        private readonly ICartService _cartService;
        private readonly IOrderService _orderService;

        public CartController(ICartService cartService, IOrderService orderService)
        {
            _cartService = cartService;
            _orderService = orderService;
        }

        public async Task<IActionResult> AddToCart(int id)
        {
            var result = await _cartService.AddToCartAsync(id, 1);
            if (!result.Success)
            {
                TempData["Error"] = result.ErrorMessage;
                return RedirectToAction("Index", "Product");
            }

            TempData["Success"] = "Item added to cart successfully!";
            return RedirectToAction("Index", "Product");
        }

        public async Task<IActionResult> Index()
        {
            var items = await _cartService.GetCartItemsAsync();
            return View(items);
        }

        public async Task<IActionResult> Remove(int id)
        {
            await _cartService.RemoveFromCartAsync(id);
            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> IncreaseQuantity(int id)
        {
            var items = await _cartService.GetCartItemsAsync();
            var item = items.FirstOrDefault(c => c.Id == id);
            if (item != null)
            {
                var result = await _cartService.UpdateQuantityAsync(id, item.Quantity + 1);
                if (!result.Success)
                    TempData["Error"] = result.ErrorMessage;
            }

            return RedirectToAction(nameof(Index));
        }

        public async Task<IActionResult> DecreaseQuantity(int id)
        {
            var items = await _cartService.GetCartItemsAsync();
            var item = items.FirstOrDefault(c => c.Id == id);
            if (item == null)
                return RedirectToAction(nameof(Index));

            if (item.Quantity > 1)
            {
                var result = await _cartService.UpdateQuantityAsync(id, item.Quantity - 1);
                if (!result.Success)
                    TempData["Error"] = result.ErrorMessage;
            }
            else
            {
                await _cartService.RemoveFromCartAsync(id);
            }

            return RedirectToAction(nameof(Index));
        }

        [HttpGet]
        public IActionResult Checkout()
        {
            return View(new CheckoutViewModel());
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Checkout(CheckoutViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var userId = UserClaimsHelper.GetUserId(User);
            if (userId == null)
                return Unauthorized();

            var result = await _orderService.CheckoutAsync(userId.Value);
            if (!result.Success)
            {
                ModelState.AddModelError(string.Empty, result.ErrorMessage ?? "Checkout failed.");
                return View(model);
            }

            TempData["Success"] = $"Order #{result.Data!.Id} completed successfully. Total: {result.Data.TotalAmount:0.00} EGP";
            return RedirectToAction(nameof(Index), "Product");
        }
    }
}
