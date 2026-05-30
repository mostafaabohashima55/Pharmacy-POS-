using Pharmacy.Models;

namespace Pharmacy.Models.DTOs
{
    public class PurchaseDto
    {
        public int Id { get; set; }
        public int SupplierId { get; set; }
        public SupplierSummaryDto? Supplier { get; set; }
        public DateTime PurchaseDate { get; set; }
        public decimal TotalCost { get; set; }
        public List<PurchaseDetailDto> PurchaseDetails { get; set; } = new();

        public static PurchaseDto FromEntity(Purchase purchase)
        {
            return new PurchaseDto
            {
                Id = purchase.Id,
                SupplierId = purchase.SupplierId,
                Supplier = purchase.Supplier == null
                    ? null
                    : SupplierSummaryDto.FromEntity(purchase.Supplier),
                PurchaseDate = purchase.PurchaseDate,
                TotalCost = purchase.TotalCost,
                PurchaseDetails = purchase.PurchaseDetails?
                    .Select(PurchaseDetailDto.FromEntity)
                    .ToList() ?? new List<PurchaseDetailDto>()
            };
        }
    }

    public class PurchaseDetailDto
    {
        public int Id { get; set; }
        public int PurchaseId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public decimal UnitCost { get; set; }
        public ProductSummaryDto? Product { get; set; }

        public static PurchaseDetailDto FromEntity(PurchaseDetail detail)
        {
            return new PurchaseDetailDto
            {
                Id = detail.Id,
                PurchaseId = detail.PurchaseId,
                ProductId = detail.ProductId,
                Quantity = detail.Quantity,
                UnitCost = detail.UnitCost,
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

    public class SupplierSummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? Address { get; set; }

        public static SupplierSummaryDto FromEntity(Supplier supplier)
        {
            return new SupplierSummaryDto
            {
                Id = supplier.Id,
                Name = supplier.Name,
                Phone = supplier.Phone,
                Address = supplier.Address
            };
        }
    }

    public class ProductSummaryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }
}
