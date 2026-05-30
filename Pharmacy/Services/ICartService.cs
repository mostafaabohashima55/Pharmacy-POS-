using Pharmacy.Models;

namespace Pharmacy.Services
{
    public interface ICartService
    {
        Task<ServiceResult<CartItem>> AddToCartAsync(int productId, int quantity = 1);
        Task<ServiceResult> RemoveFromCartAsync(int cartItemId);
        Task<ServiceResult<CartItem>> UpdateQuantityAsync(int cartItemId, int quantity);
        Task<List<CartItem>> GetCartItemsAsync();
    }
}
