using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SportShop.API.Models;

namespace SportShop.API.Data
{
    public class AppDbContext : IdentityDbContext<User>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }
        public DbSet<ReplicationLog> ReplicationLogs { get; set; }

        public override async Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
        {
            // Логируем изменения для репликации
            var replicationEntries = new List<ReplicationLog>();
            var changedEntities = ChangeTracker.Entries()
                .Where(e => e.State == EntityState.Added || 
                           e.State == EntityState.Modified || 
                           e.State == EntityState.Deleted)
                .Where(e => e.Entity is Product) // Реплицируем только продукты
                .ToList();

            foreach (var entry in changedEntities)
            {
                var action = entry.State switch
                {
                    EntityState.Added => "INSERT",
                    EntityState.Modified => "UPDATE", 
                    EntityState.Deleted => "DELETE",
                    _ => "UNKNOWN"
                };

                if (entry.Entity is Product product)
                {
                    var replicationLog = new ReplicationLog
                    {
                        TableName = "Products",
                        Action = action,
                        Data = System.Text.Json.JsonSerializer.Serialize(new
                        {
                            Id = product.Id,
                            product.Name,
                            product.Price,
                            product.Image,
                            product.Color,
                            product.ForChildren,
                            product.Sport1,
                            product.Sport2,
                            product.Sport3
                        }),
                        CreatedAt = DateTime.UtcNow,
                        IsReplicated = false
                    };

                    replicationEntries.Add(replicationLog);
                }
            }

            // Сначала сохраняем основные изменения
            var result = await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);

            // Затем сохраняем логи репликации
            if (replicationEntries.Any())
            {
                await ReplicationLogs.AddRangeAsync(replicationEntries, cancellationToken);
                await base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
            }

            return result;
        }
    }
}