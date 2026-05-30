using System.ComponentModel.DataAnnotations;

namespace Pharmacy.Models.DTOs
{
    public class SupplierRequest
    {
        [Required(ErrorMessage = "Supplier name is required")]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [Phone]
        [StringLength(50)]
        public string? Phone { get; set; }

        [StringLength(500)]
        public string? Address { get; set; }
    }
}
