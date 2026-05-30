using System.Security.Claims;

namespace Pharmacy.Helpers
{
    public static class UserClaimsHelper
    {
        public static int? GetUserId(ClaimsPrincipal user)
        {
            var id = user.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(id, out var userId) ? userId : null;
        }
    }
}
