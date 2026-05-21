namespace MenuFlowPro.API.Models;

public class Plan
{
    public Guid Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public int MaxProducts { get; set; }

    public bool HasReports { get; set; }

    public bool IsActive { get; set; } = true;
}