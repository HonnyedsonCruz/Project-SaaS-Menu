using MenuFlowPro.API.Data;
using MenuFlowPro.API.Models;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Services;

public class SubscriptionGuardService
{
    private readonly AppDbContext _context;

    public SubscriptionGuardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> CanStoreUseSystemAsync(Guid storeId)
    {
        var subscription = await _context.Subscriptions
            .FirstOrDefaultAsync(s => s.StoreId == storeId);

        if (subscription is null)
            return false;

        if (subscription.Status == SubscriptionStatus.Trial &&
            subscription.TrialEndDate < DateTime.UtcNow)
        {
            subscription.Status = SubscriptionStatus.Expired;
            await _context.SaveChangesAsync();
            return false;
        }

        return subscription.Status == SubscriptionStatus.Trial ||
               subscription.Status == SubscriptionStatus.Active;
    }
}