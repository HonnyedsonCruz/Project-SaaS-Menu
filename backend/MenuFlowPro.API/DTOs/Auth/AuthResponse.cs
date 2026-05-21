namespace MenuFlowPro.API.DTOs.Auth;

public class AuthResponse
{
    public string Token { get; set; } = string.Empty;

    public UserResponse User { get; set; } = new();

    public StoreResponse Store { get; set; } = new();

    public SubscriptionResponse Subscription { get; set; } = new();
}

public class UserResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;
}

public class StoreResponse
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Slug { get; set; } = string.Empty;

    public string PublicUrl { get; set; } = string.Empty;
}

public class SubscriptionResponse
{
    public string Status { get; set; } = string.Empty;

    public DateTime TrialEndDate { get; set; }

    public int RemainingDays { get; set; }
}