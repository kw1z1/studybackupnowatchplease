using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SportShop.API.Models;

namespace SportShop.API.Data
{
    public class AppDbContextReplica : IdentityDbContext<User>
    {
        public AppDbContextReplica(DbContextOptions<AppDbContextReplica> options) : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }
    }
}