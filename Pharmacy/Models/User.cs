using System.ComponentModel.DataAnnotations;
using Pharmacy.Models.Enums;

namespace Pharmacy.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required(ErrorMessage = "Name is required")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Password is required")]
        [DataType(DataType.Password)]
        public string Password { get; set; } = string.Empty;

        [Display(Name = "Profile Image")]
        public string? ProfileImageUrl { get; set; }

        [Required]
        public UserRole Role { get; set; } = UserRole.Cashier;
    }
}
