using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Public;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MenuFlowPro.API.DTOs.Orders;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/public")]
public class PublicController : ControllerBase
{
    private readonly AppDbContext _context;

    public PublicController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("stores/{slug}")]
    public async Task<ActionResult<PublicStoreResponse>> GetStoreBySlug(string slug)
    {
        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Slug == slug);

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

        var canReceiveOrders =
            store.IsOpen &&
            (
                subscription.Status == SubscriptionStatus.Trial ||
                subscription.Status == SubscriptionStatus.Active
            );

        var response = new PublicStoreResponse
        {
            Id = store.Id,
            Name = store.Name,
            Slug = store.Slug,
            WhatsappNumber = store.WhatsappNumber,
            LogoUrl = store.LogoUrl,
            BannerUrl = store.BannerUrl,
            Description = store.Description,
            IsOpen = store.IsOpen,
            SubscriptionStatus = subscription.Status.ToString(),
            CanReceiveOrders = canReceiveOrders
        };

        return Ok(response);
    }

    [HttpGet("stores/{slug}/products")]
    public async Task<ActionResult<List<PublicProductResponse>>> GetProductsByStoreSlug(string slug)
    {
        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Slug == slug);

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

        var canShowProducts =
            subscription.Status == SubscriptionStatus.Trial ||
            subscription.Status == SubscriptionStatus.Active;

        if (!canShowProducts)
            return Forbid("Cardápio indisponível. Assinatura expirada ou inativa.");

        var products = await _context.Products
            .Include(p => p.Category)
            .Where(p =>
                p.StoreId == store.Id &&
                p.IsAvailable &&
                (p.Category == null || p.Category.IsActive))
            .OrderBy(p => p.Category != null ? p.Category.SortOrder : 999)
            .ThenBy(p => p.Name)
            .Select(p => new PublicProductResponse
            {
                Id = p.Id,
                CategoryId = p.CategoryId,
                CategoryName = p.Category != null ? p.Category.Name : null,
                CategorySortOrder = p.Category != null ? p.Category.SortOrder : 999,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                ImageUrl = p.ImageUrl,
                IsAvailable = p.IsAvailable
            })
            .ToListAsync();

        return Ok(products);
    }
    [HttpPost("stores/{slug}/orders")]
    public async Task<ActionResult<OrderResponse>> CreateOrder(string slug, CreatePublicOrderRequest request)
    {
        var store = await _context.Stores
            .Include(s => s.Subscription)
            .FirstOrDefaultAsync(s => s.Slug == slug);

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

        var canReceiveOrders =
            store.IsOpen &&
            (
                subscription.Status == SubscriptionStatus.Trial ||
                subscription.Status == SubscriptionStatus.Active
            );

        if (!canReceiveOrders)
            return BadRequest("Esta loja não está disponível para receber pedidos no momento.");

        if (string.IsNullOrWhiteSpace(request.CustomerName))
            return BadRequest("O nome do cliente é obrigatório.");

        if (string.IsNullOrWhiteSpace(request.CustomerPhone))
            return BadRequest("O telefone do cliente é obrigatório.");

        if (request.Items.Count == 0)
            return BadRequest("O pedido precisa ter pelo menos um item.");

        if (request.DeliveryFee < 0)
            return BadRequest("A taxa de entrega não pode ser negativa.");

        if (request.DeliveryType == DeliveryType.Delivery &&
            string.IsNullOrWhiteSpace(request.CustomerAddress))
        {
            return BadRequest("O endereço é obrigatório para entrega.");
        }

        var productIds = request.Items.Select(i => i.ProductId).Distinct().ToList();

        var products = await _context.Products
            .Where(p =>
                p.StoreId == store.Id &&
                productIds.Contains(p.Id) &&
                p.IsAvailable)
            .ToListAsync();

        if (products.Count != productIds.Count)
            return BadRequest("Um ou mais produtos são inválidos ou estão indisponíveis.");

        var order = new Order
        {
            Id = Guid.NewGuid(),
            StoreId = store.Id,
            CustomerName = request.CustomerName.Trim(),
            CustomerPhone = request.CustomerPhone.Trim(),
            CustomerAddress = string.IsNullOrWhiteSpace(request.CustomerAddress) ? null : request.CustomerAddress.Trim(),
            Observation = string.IsNullOrWhiteSpace(request.Observation) ? null : request.Observation.Trim(),
            PaymentMethod = request.PaymentMethod,
            DeliveryType = request.DeliveryType,
            DeliveryFee = request.DeliveryFee,
            Status = OrderStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        decimal subtotal = 0;

        foreach (var itemRequest in request.Items)
        {
            if (itemRequest.Quantity <= 0)
                return BadRequest("A quantidade dos itens precisa ser maior que zero.");

            var product = products.First(p => p.Id == itemRequest.ProductId);

            var itemTotal = product.Price * itemRequest.Quantity;

            var orderItem = new OrderItem
            {
                Id = Guid.NewGuid(),
                OrderId = order.Id,
                Order = order,
                ProductId = product.Id,
                Product = product,
                ProductName = product.Name,
                Quantity = itemRequest.Quantity,
                UnitPrice = product.Price,
                Total = itemTotal,
                Observation = string.IsNullOrWhiteSpace(itemRequest.Observation) ? null : itemRequest.Observation.Trim()
            };

            subtotal += itemTotal;
            order.Items.Add(orderItem);
        }

        order.Subtotal = subtotal;
        order.Total = subtotal + order.DeliveryFee;

        await _context.Orders.AddAsync(order);
        await _context.SaveChangesAsync();

        var response = new OrderResponse
        {
            Id = order.Id,
            CustomerName = order.CustomerName,
            CustomerPhone = order.CustomerPhone,
            CustomerAddress = order.CustomerAddress,
            Observation = order.Observation,
            PaymentMethod = order.PaymentMethod.ToString(),
            DeliveryType = order.DeliveryType.ToString(),
            Subtotal = order.Subtotal,
            DeliveryFee = order.DeliveryFee,
            Total = order.Total,
            Status = order.Status.ToString(),
            CreatedAt = order.CreatedAt,
            Items = order.Items.Select(i => new OrderItemResponse
            {
                Id = i.Id,
                ProductId = i.ProductId,
                ProductName = i.ProductName,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice,
                Total = i.Total,
                Observation = i.Observation
            }).ToList()
        };

        return Created($"api/public/stores/{slug}/orders/{order.Id}", response);
    }
}