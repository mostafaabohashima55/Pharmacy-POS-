using System.ComponentModel.DataAnnotations;

namespace Pharmacy.Models.DTOs
{
    public class UpdateCartQuantityRequest
    {
        [Required]
        [Range(1, int.MaxValue, ErrorMessage = "Quantity must be at least 1")]
        public int Quantity { get; set; }
    }
}
