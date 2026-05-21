using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Dashboard;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public DashboardController(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    [HttpGet("summary")]
    public async Task<ActionResult<DashboardSummaryResponse>> GetSummary()
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Id == storeId.Value);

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

        var today = DateTime.UtcNow.Date;
        var tomorrow = today.AddDays(1);

        var todayOrders = await _context.Orders
            .Where(o =>
                o.StoreId == store.Id &&
                o.CreatedAt >= today &&
                o.CreatedAt < tomorrow)
            .CountAsync();

        var todayRevenue = await _context.Orders
            .Where(o =>
                o.StoreId == store.Id &&
                o.CreatedAt >= today &&
                o.CreatedAt < tomorrow &&
                o.Status != OrderStatus.Canceled)
            .SumAsync(o => (decimal?)o.Total) ?? 0;

        var pendingOrders = await _context.Orders
            .Where(o =>
                o.StoreId == store.Id &&
                o.Status == OrderStatus.Pending)
            .CountAsync();

        var totalProducts = await _context.Products
            .Where(p => p.StoreId == store.Id)
            .CountAsync();

        var totalCategories = await _context.Categories
            .Where(c => c.StoreId == store.Id)
            .CountAsync();

        var publicBaseUrl = _configuration["App:PublicBaseUrl"] ?? "http://localhost:5173";

        var remainingDays = Math.Max(
            0,
            (int)Math.Ceiling((subscription.TrialEndDate - DateTime.UtcNow).TotalDays)
        );

        var response = new DashboardSummaryResponse
        {
            StoreName = store.Name,
            StoreSlug = store.Slug,
            PublicUrl = $"{publicBaseUrl}/{store.Slug}",
            IsOpen = store.IsOpen,
            SubscriptionStatus = subscription.Status.ToString(),
            TrialEndDate = subscription.TrialEndDate,
            RemainingTrialDays = remainingDays,
            TodayOrders = todayOrders,
            TodayRevenue = todayRevenue,
            PendingOrders = pendingOrders,
            TotalProducts = totalProducts,
            TotalCategories = totalCategories
        };

        return Ok(response);
    }

    private Guid? GetStoreIdFromToken()
    {
        var storeIdClaim = User.FindFirst("storeId")?.Value;

        if (string.IsNullOrWhiteSpace(storeIdClaim))
            return null;

        if (!Guid.TryParse(storeIdClaim, out var storeId))
            return null;

        return storeId;
    }
}