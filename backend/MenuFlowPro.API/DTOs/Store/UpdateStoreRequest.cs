namespace MenuFlowPro.API.DTOs.Store;

public class UpdateStoreRequest
{
    public string Name { get; set; } = string.Empty;

    public string WhatsappNumber { get; set; } = string.Empty;

    public string? LogoUrl { get; set; }

    public string? BannerUrl { get; set; }

    public string? Description { get; set; }

    public bool IsOpen { get; set; }
}