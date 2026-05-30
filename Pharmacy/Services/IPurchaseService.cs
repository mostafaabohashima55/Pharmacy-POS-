using Pharmacy.Models;
using Pharmacy.Models.DTOs;

namespace Pharmacy.Services
{
    public interface IPurchaseService
    {
        Task<ServiceResult<Purchase>> CreatePurchaseAsync(CreatePurchaseRequest request);
    }
}
