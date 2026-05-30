using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Pharmacy.Controllers
{
    [Authorize]
    public class CategoriesController : Controller
    {
        public IActionResult Index()
        {
            ViewData["Title"] = "Categories";
            ViewData["Subtitle"] = "Organize product categories";
            return View();
        }
    }
}
