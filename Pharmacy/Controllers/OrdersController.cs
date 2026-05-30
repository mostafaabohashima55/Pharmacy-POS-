using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pharmacy.Controllers
{
    [Authorize]
    public class OrdersController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Orders";
            ViewData["Subtitle"] = "Sales history and order management";
            return View();
        }

        public IActionResult Details(int id)
        {
            ViewData["Title"] = "Order Details";
            ViewData["Subtitle"] = $"Order #{id}";
            ViewBag.OrderId = id;
            return View();
        }
    }
}
