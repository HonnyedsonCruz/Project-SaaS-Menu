namespace MenuFlowPro.API.DTOs.Public;

public class PublicStoreResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string WhatsappNumber { get; set; } = string.Empty;

    public string? LogoUrl { get; set; }

    public string? BannerUrl { get; set; }

    public string? Description { get; set; }

    public bool IsOpen { get; set; }

    public string SubscriptionStatus { get; set; } = string.Empty;

    public bool CanReceiveOrders { get; set; }
}