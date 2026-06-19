using System;

namespace backend.Models
{
    public class Promotion
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty; // e.g. WELCOME10, SUMMER20
        public string Description { get; set; } = string.Empty;
        public string DiscountType { get; set; } = "Percentage"; // Percentage, Fixed
        public decimal DiscountValue { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
