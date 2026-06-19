namespace backend.DTOs
{
    public class PromotionDto
    {
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string DiscountType { get; set; } = string.Empty; // Percentage, Fixed
        public decimal DiscountValue { get; set; }
    }
}
