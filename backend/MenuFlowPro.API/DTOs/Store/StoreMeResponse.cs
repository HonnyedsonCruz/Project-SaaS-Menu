namespace MenuFlowPro.API.DTOs.Store;

public class StoreMeResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string PublicUrl { get; set; } = string.Empty;

    public string WhatsappNumber { get; set; } = string.Empty;

    public string? LogoUrl { get; set; }

    public string? BannerUrl { get; set; }

    public string? Description { get; set; }

    public bool IsOpen { get; set; }

    public SubscriptionMeResponse Subscription { get; set; } = new();
}

public class SubscriptionMeResponse
{
    public string Status { get; set; } = string.Empty;

    public DateTime TrialStartDate { get; set; }

    public DateTime TrialEndDate { get; set; }

    public int RemainingDays { get; set; }
}