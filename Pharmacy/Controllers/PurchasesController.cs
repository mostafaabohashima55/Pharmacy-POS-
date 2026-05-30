using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pharmacy.Controllers
{
    [Authorize(Roles = "Admin")]
    public class PurchasesController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Purchases";
            ViewData["Subtitle"] = "Stock purchases from suppliers";
            return View();
        }
    }
}
