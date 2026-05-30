using Pharmacy.Models;
using Pharmacy.Models.Enums;

namespace Pharmacy.Models.DTOs
{
    public class OrderDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public UserSummaryDto? User { get; set; }
        public DateTime OrderDate { get; set; }
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; }
        public List<OrderDetailDto> OrderDetails { get; set; } = new();

        public static OrderDto FromEntity(Order order, bool includeDetails = true)
        {
            return new OrderDto
            {
                Id = order.Id,
                UserId = order.UserId,
                User = order.User == null
                    ? null
                    : new UserSummaryDto { Id = order.User.Id, Name = order.User.Name },
                OrderDate = order.OrderDate,
                TotalAmount = order.TotalAmount,
                Status = order.Status,
                OrderDetails = includeDetails
                    ? order.OrderDetails?.Select(OrderDetailDto.FromEntity).ToList() ?? new List<OrderDetailDto>()
                    : new List<OrderDetailDto>()
            };
        }
    }

    public class OrderDetailDto
    {
        public int Id { get; set; }
        public int OrderId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal SubTotal { get; set; }
        public ProductSummaryDto? Product { get; set; }

        public static OrderDetailDto FromEntity(OrderDetail detail)
        {
            return new OrderDetailDto
            {
                Id = detail.Id,
                OrderId = detail.OrderId,
                ProductId = detail.ProductId,
                Quantity = detail.Quantity,
                UnitPrice = detail.UnitPrice,
                SubTotal = detail.SubTotal,
                Product = detail.Product == null
                    ? null
                    : new ProductSummaryDto
                    {
                        Id = detail.Product.Id,
                        Name = detail.Product.Name
                    }
            };
        }
    }

    public class UserSummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }
}
