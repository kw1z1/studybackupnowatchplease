using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using SportShop.API.Data;
using SportShop.API.Models;

var builder = WebApplication.CreateBuilder(args);

// Добавляем сервисы
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpClient();

// Основная база данных
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=sportshop.db"));

// Identity
builder.Services.AddIdentity<User, IdentityRole>(options =>
{
    options.Password.RequireDigit = false;
    options.Password.RequireLowercase = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequiredLength = 3;
})
.AddEntityFrameworkStores<AppDbContext>()
.AddDefaultTokenProviders();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// Middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAngular");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Инициализация базы данных
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<User>>();
    
    Console.WriteLine("🔄 Создаем базу данных...");
    context.Database.EnsureCreated();
    
    // Заполняем базу тестовыми данными
    if (!context.Products.Any())
    {
        Console.WriteLine("🔄 Заполняем базу тестовыми данными...");
        
        context.Products.AddRange(
            new Product
            {
                Name = "Футбольный мяч",
                Price = 1500,
                Image = "https://via.placeholder.com/150?text=Мяч",
                Color = "белый",
                ForChildren = true,
                Sport1 = "Футбол",
                Sport2 = "Волейбол",
                Sport3 = "Баскетбол"
            },
            new Product
            {
                Name = "Теннисная ракетка",
                Price = 3000,
                Image = "https://via.placeholder.com/150?text=Ракетка",
                Color = "черный",
                ForChildren = false,
                Sport1 = "Теннис",
                Sport2 = "Бадминтон",
                Sport3 = "Настольный теннис"
            }
        );
        context.SaveChanges();
        Console.WriteLine($"✅ База: {context.Products.Count()} товаров");
    }

    // Создаем тестового пользователя
    var testUser = await userManager.FindByEmailAsync("admin@sportshop.ru");
    if (testUser == null)
    {
        var user = new User { UserName = "admin@sportshop.ru", Email = "admin@sportshop.ru", FirstName = "Admin", LastName = "User" };
        var result = await userManager.CreateAsync(user, "123");
        if (result.Succeeded)
        {
            Console.WriteLine("✅ Тестовый пользователь создан: admin@sportshop.ru / 123");
        }
    }
}

Console.WriteLine("🚀 API запущен!");
Console.WriteLine("📊 База данных: sportshop.db");
Console.WriteLine("🌐 Репликация доступна через:");
Console.WriteLine("   GET  /api/simplereplication/download-db");
Console.WriteLine("   POST /api/simplereplication/upload-db");
Console.WriteLine("   POST /api/simplereplication/send-to-computer");

app.Run();