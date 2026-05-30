using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pharmacy.Controllers
{
    [Authorize]
    public class PosController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Point of Sale";
            ViewData["Subtitle"] = "Process sales quickly";
            return View();
        }
    }
}
