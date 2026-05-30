using System.ComponentModel.DataAnnotations;

namespace Pharmacy.Models
{
    public class CheckoutViewModel
    {
        [Required(ErrorMessage = "Full Name is required")]
        [Display(Name = "Full Name")]
        public string FullName { get; set; }

        [Required(ErrorMessage = "Phone Number is required")]
        [Phone]
        [Display(Name = "Phone Number")]
        public string PhoneNumber { get; set; }

        [Required(ErrorMessage = "Address is required")]
        [Display(Name = "Delivery Address")]
        public string Address { get; set; }
    }
}
