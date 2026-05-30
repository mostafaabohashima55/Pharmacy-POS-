using Pharmacy.Models;

namespace Pharmacy.Models.DTOs
{
    public class ProductDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? ImagePath { get; set; }
        public int CategoryId { get; set; }
        public CategorySummaryDto? Category { get; set; }
        public int Quantity { get; set; }
        public DateTime? ExpiryDate { get; set; }
        public decimal? BuyPrice { get; set; }

        public static ProductDto FromEntity(Product product)
        {
            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                ImagePath = product.ImagePath,
                CategoryId = product.CategoryId,
                Category = product.Category == null
                    ? null
                    : new CategorySummaryDto
                    {
                        Id = product.Category.Id,
                        Name = product.Category.Name
                    },
                Quantity = product.Quantity,
                ExpiryDate = product.ExpiryDate,
                BuyPrice = product.BuyPrice
            };
        }
    }

    public class CategorySummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }
}
