using System.Security.Claims;
using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Store;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MenuFlowPro.API.Services;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class StoreController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly SubscriptionGuardService _subscriptionGuardService;

    public StoreController(
        AppDbContext context,
        IConfiguration configuration,
        SubscriptionGuardService subscriptionGuardService)
    {
        _context = context;
        _configuration = configuration;
        _subscriptionGuardService = subscriptionGuardService;
    }

    [HttpGet("me")]
    public async Task<ActionResult<StoreMeResponse>> GetMyStore()
    {
        var storeIdClaim = User.FindFirst("storeId")?.Value;

        if (string.IsNullOrWhiteSpace(storeIdClaim))
            return Unauthorized("Token inválido: loja não encontrada.");

        if (!Guid.TryParse(storeIdClaim, out var storeId))
            return Unauthorized("Token inválido: identificador da loja inválido.");

        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Id == storeId);

        if (store is null)
            return NotFound("Loja não encontrada.");

        if (store.Subscription is null)
            return BadRequest("Loja não possui assinatura vinculada.");

        var subscription = store.Subscription;

        if (subscription.Status == SubscriptionStatus.Trial &&
            subscription.TrialEndDate < DateTime.UtcNow)
        {
            subscription.Status = SubscriptionStatus.Expired;
            await _context.SaveChangesAsync();
        }

        var publicBaseUrl = _configuration["App:PublicBaseUrl"] ?? "http://localhost:5173";

        var remainingDays = Math.Max(
            0,
            (int)Math.Ceiling((subscription.TrialEndDate - DateTime.UtcNow).TotalDays)
        );

        var response = new StoreMeResponse
        {
            Id = store.Id,
            Name = store.Name,
            Slug = store.Slug,
            PublicUrl = $"{publicBaseUrl}/{store.Slug}",
            WhatsappNumber = store.WhatsappNumber,
            LogoUrl = store.LogoUrl,
            BannerUrl = store.BannerUrl,
            Description = store.Description,
            IsOpen = store.IsOpen,
            Subscription = new SubscriptionMeResponse
            {
                Status = subscription.Status.ToString(),
                TrialStartDate = subscription.TrialStartDate,
                TrialEndDate = subscription.TrialEndDate,
                RemainingDays = remainingDays
            }
        };

        return Ok(response);
    }
    [HttpPut("me")]
    public async Task<ActionResult<StoreMeResponse>> UpdateMyStore(UpdateStoreRequest request)
    {
        var storeIdClaim = User.FindFirst("storeId")?.Value;

        if (string.IsNullOrWhiteSpace(storeIdClaim))
            return Unauthorized("Token inválido: loja não encontrada.");
        

        if (!Guid.TryParse(storeIdClaim, out var storeId))
            return Unauthorized("Token inválido: identificador da loja inválido.");

        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.WhatsappNumber))
        {
            return BadRequest("Nome da loja e WhatsApp são obrigatórios.");
        }
        
        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");
        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Id == storeId);

        if (store is null)
            return NotFound("Loja não encontrada.");

        if (store.Subscription is null)
            return BadRequest("Loja não possui assinatura vinculada.");

        store.Name = request.Name.Trim();
        store.WhatsappNumber = request.WhatsappNumber.Trim();
        store.LogoUrl = string.IsNullOrWhiteSpace(request.LogoUrl) ? null : request.LogoUrl.Trim();
        store.BannerUrl = string.IsNullOrWhiteSpace(request.BannerUrl) ? null : request.BannerUrl.Trim();
        store.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        store.IsOpen = request.IsOpen;

        if (store.Subscription.Status == SubscriptionStatus.Trial &&
            store.Subscription.TrialEndDate < DateTime.UtcNow)
        {
            store.Subscription.Status = SubscriptionStatus.Expired;
        }

        await _context.SaveChangesAsync();

        var publicBaseUrl = _configuration["App:PublicBaseUrl"] ?? "http://localhost:5173";

        var remainingDays = Math.Max(
            0,
            (int)Math.Ceiling((store.Subscription.TrialEndDate - DateTime.UtcNow).TotalDays)
        );

        var response = new StoreMeResponse
        {
            Id = store.Id,
            Name = store.Name,
            Slug = store.Slug,
            PublicUrl = $"{publicBaseUrl}/{store.Slug}",
            WhatsappNumber = store.WhatsappNumber,
            LogoUrl = store.LogoUrl,
            BannerUrl = store.BannerUrl,
            Description = store.Description,
            IsOpen = store.IsOpen,
            Subscription = new SubscriptionMeResponse
            {
                Status = store.Subscription.Status.ToString(),
                TrialStartDate = store.Subscription.TrialStartDate,
                TrialEndDate = store.Subscription.TrialEndDate,
                RemainingDays = remainingDays
            }
        };

        return Ok(response);
    }
}