using MenuFlowPro.API.Models;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Store> Stores => Set<Store>();
    public DbSet<Plan> Plans => Set<Plan>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Subscription> Subscriptions => Set<Subscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.Id);

            entity.Property(u => u.Name)
                .IsRequired()
                .HasMaxLength(120);

            entity.Property(u => u.Email)
                .IsRequired()
                .HasMaxLength(160);

            entity.HasIndex(u => u.Email)
                .IsUnique();

            entity.Property(u => u.PasswordHash)
                .IsRequired();

            entity.Property(u => u.Role)
                .IsRequired()
                .HasMaxLength(40);
        });

        modelBuilder.Entity<Store>(entity =>
        {
            entity.HasKey(s => s.Id);

            entity.Property(s => s.Name)
                .IsRequired()
                .HasMaxLength(140);

            entity.Property(s => s.Slug)
                .IsRequired()
                .HasMaxLength(160);

            entity.HasIndex(s => s.Slug)
                .IsUnique();

            entity.Property(s => s.WhatsappNumber)
                .IsRequired()
                .HasMaxLength(30);

            entity.HasOne(s => s.OwnerUser)
                .WithOne(u => u.Store)
                .HasForeignKey<Store>(s => s.OwnerUserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Plan>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Name)
                .IsRequired()
                .HasMaxLength(80);

            entity.Property(p => p.Price)
                .HasColumnType("decimal(10,2)");

            entity.Property(p => p.MaxProducts)
                .IsRequired();
        });

        modelBuilder.Entity<Subscription>(entity =>
        {
            entity.HasKey(s => s.Id);

            entity.Property(s => s.Status)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.HasOne(s => s.Store)
                .WithOne(store => store.Subscription)
                .HasForeignKey<Subscription>(s => s.StoreId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(s => s.Plan)
                .WithMany()
                .HasForeignKey(s => s.PlanId)
                .OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<Category>(entity =>
        {
            entity.HasKey(c => c.Id);

            entity.Property(c => c.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.HasOne(c => c.Store)
                .WithMany(s => s.Categories)
                .HasForeignKey(c => c.StoreId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasIndex(c => new { c.StoreId, c.Name })
                .IsUnique();
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Name)
                .IsRequired()
                .HasMaxLength(140);

            entity.Property(p => p.Description)
                .HasMaxLength(500);

            entity.Property(p => p.Price)
                .HasColumnType("decimal(10,2)");

            entity.HasOne(p => p.Store)
                .WithMany(s => s.Products)
                .HasForeignKey(p => p.StoreId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.SetNull);
        });
        modelBuilder.Entity<Order>(entity =>
        {
            entity.HasKey(o => o.Id);

            entity.Property(o => o.CustomerName)
                .IsRequired()
                .HasMaxLength(120);

            entity.Property(o => o.CustomerPhone)
                .IsRequired()
                .HasMaxLength(30);

            entity.Property(o => o.CustomerAddress)
                .HasMaxLength(250);

            entity.Property(o => o.Observation)
                .HasMaxLength(500);

            entity.Property(o => o.PaymentMethod)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(o => o.DeliveryType)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(o => o.Status)
                .HasConversion<string>()
                .HasMaxLength(30);

            entity.Property(o => o.Subtotal)
                .HasColumnType("decimal(10,2)");

            entity.Property(o => o.DeliveryFee)
                .HasColumnType("decimal(10,2)");

            entity.Property(o => o.Total)
                .HasColumnType("decimal(10,2)");

            entity.HasOne(o => o.Store)
                .WithMany(s => s.Orders)
                .HasForeignKey(o => o.StoreId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<OrderItem>(entity =>
        {
            entity.HasKey(i => i.Id);

            entity.Property(i => i.ProductName)
                .IsRequired()
                .HasMaxLength(140);

            entity.Property(i => i.UnitPrice)
                .HasColumnType("decimal(10,2)");

            entity.Property(i => i.Total)
                .HasColumnType("decimal(10,2)");

            entity.Property(i => i.Observation)
                .HasMaxLength(300);

            entity.HasOne(i => i.Order)
                .WithMany(o => o.Items)
                .HasForeignKey(i => i.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(i => i.Product)
                .WithMany(p => p.OrderItems)
                .HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}