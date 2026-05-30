using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pharmacy.Controllers
{
    [Authorize(Roles = "Admin")]
    public class SuppliersController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Suppliers";
            ViewData["Subtitle"] = "Manage supplier contacts";
            return View();
        }
    }
}
