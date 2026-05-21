namespace MenuFlowPro.API.DTOs.Categories;

public class CreateCategoryRequest
{
    public string Name { get; set; } = string.Empty;

    public int SortOrder { get; set; }

    public bool IsActive { get; set; } = true;
}