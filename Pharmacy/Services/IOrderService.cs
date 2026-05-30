using Pharmacy.Models;

namespace Pharmacy.Services
{
    public interface IOrderService
    {
        Task<ServiceResult<Order>> CheckoutAsync(int userId);
    }
}
