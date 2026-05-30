using System.ComponentModel.DataAnnotations;

namespace Pharmacy.Models.DTOs
{
    public class CreatePurchaseRequest
    {
        [Required]
        public int SupplierId { get; set; }

        [Required]
        [MinLength(1, ErrorMessage = "At least one purchase line is required")]
        public List<PurchaseLineRequest> Lines { get; set; } = new();
    }

    public class PurchaseLineRequest
    {
        [Required]
        public int ProductId { get; set; }

        [Required]
        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required]
        [Range(0.01, double.MaxValue)]
        public decimal UnitCost { get; set; }
    }
}
