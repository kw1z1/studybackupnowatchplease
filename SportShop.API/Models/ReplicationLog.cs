namespace SportShop.API.Models
{
    public class ReplicationLog
    {
        public int Id { get; set; }
        public string TableName { get; set; } = string.Empty;
        public string Action { get; set; } = string.Empty; // INSERT, UPDATE, DELETE
        public string Data { get; set; } = string.Empty; // JSON данные
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsReplicated { get; set; } = false;
    }
}