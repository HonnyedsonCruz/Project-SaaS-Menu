namespace MenuFlowPro.API.DTOs.Dashboard;

public class DashboardSummaryResponse
{
    public string StoreName { get; set; } = string.Empty;

    public string StoreSlug { get; set; } = string.Empty;

    public string PublicUrl { get; set; } = string.Empty;

    public bool IsOpen { get; set; }

    public string SubscriptionStatus { get; set; } = string.Empty;

    public DateTime TrialEndDate { get; set; }

    public int RemainingTrialDays { get; set; }

    public int TodayOrders { get; set; }

    public decimal TodayRevenue { get; set; }

    public int PendingOrders { get; set; }

    public int TotalProducts { get; set; }

    public int TotalCategories { get; set; }
}