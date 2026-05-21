namespace MenuFlowPro.API.Models;

public class Store
{
    public Guid Id { get; set; }

    public Guid OwnerUserId { get; set; }

    public User OwnerUser { get; set; } = null!;

    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string WhatsappNumber { get; set; } = string.Empty;

    public string? LogoUrl { get; set; }

    public string? BannerUrl { get; set; }

    public string? Description { get; set; }

    public bool IsOpen { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Subscription? Subscription { get; set; }
    public List<Category> Categories { get; set; } = new();

    public List<Product> Products { get; set; } = new();
    public List<Order> Orders { get; set; } = new();
}