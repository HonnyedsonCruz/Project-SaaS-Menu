namespace MenuFlowPro.API.Models;

public class Subscription
{
    public Guid Id { get; set; }

    public Guid StoreId { get; set; }

    public Store Store { get; set; } = null!;

    public Guid? PlanId { get; set; }

    public Plan? Plan { get; set; }

    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Trial;

    public DateTime TrialStartDate { get; set; } = DateTime.UtcNow;

    public DateTime TrialEndDate { get; set; } = DateTime.UtcNow.AddDays(7);

    public DateTime? CurrentPeriodStart { get; set; }

    public DateTime? CurrentPeriodEnd { get; set; }

    public string? MercadoPagoSubscriptionId { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}