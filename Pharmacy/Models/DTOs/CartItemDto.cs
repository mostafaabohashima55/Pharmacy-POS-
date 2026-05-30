using Pharmacy.Models;

namespace Pharmacy.Models.DTOs
{
    public class CartItemDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public ProductCartDto? Product { get; set; }

        public static CartItemDto FromEntity(CartItem item)
        {
            return new CartItemDto
            {
                Id = item.Id,
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                Product = item.Product == null
                    ? null
                    : new ProductCartDto
                    {
                        Id = item.Product.Id,
                        Name = item.Product.Name,
                        Price = item.Product.Price,
                        ImagePath = item.Product.ImagePath,
                        Quantity = item.Product.Quantity
                    }
            };
        }
    }

    public class ProductCartDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? ImagePath { get; set; }
        public int Quantity { get; set; }
    }
}
