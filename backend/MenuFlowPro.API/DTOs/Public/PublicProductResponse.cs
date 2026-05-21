namespace MenuFlowPro.API.DTOs.Public;

public class PublicProductResponse
{
    public Guid Id { get; set; }

    public Guid? CategoryId { get; set; }

    public string? CategoryName { get; set; }

    public int CategorySortOrder { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal Price { get; set; }

    public string? ImageUrl { get; set; }

    public bool IsAvailable { get; set; }
}