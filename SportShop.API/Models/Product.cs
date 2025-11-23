namespace SportShop.API.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Image { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
        public bool ForChildren { get; set; }
        public string Sport1 { get; set; } = string.Empty;
        public string Sport2 { get; set; } = string.Empty;
        public string Sport3 { get; set; } = string.Empty;
    }
}