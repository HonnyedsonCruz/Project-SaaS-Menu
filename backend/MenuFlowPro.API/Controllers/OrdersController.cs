using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Orders;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _context;

    public OrdersController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<List<OrderResponse>>> GetOrders()
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var orders = await _context.Orders
            .Include(o => o.Items)
            .Where(o => o.StoreId == storeId.Value)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new OrderResponse
            {
                Id = o.Id,
                CustomerName = o.CustomerName,
                CustomerPhone = o.CustomerPhone,
                CustomerAddress = o.CustomerAddress,
                Observation = o.Observation,
                PaymentMethod = o.PaymentMethod.ToString(),
                DeliveryType = o.DeliveryType.ToString(),
                Subtotal = o.Subtotal,
                DeliveryFee = o.DeliveryFee,
                Total = o.Total,
                Status = o.Status.ToString(),
                CreatedAt = o.CreatedAt,
                Items = o.Items.Select(i => new OrderItemResponse
                {
                    Id = i.Id,
                    ProductId = i.ProductId,
                    ProductName = i.ProductName,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    Total = i.Total,
                    Observation = i.Observation
                }).ToList()
            })
            .ToListAsync();

        return Ok(orders);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OrderResponse>> GetOrderById(Guid id)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var order = await _context.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id && o.StoreId == storeId.Value);

        if (order is null)
            return NotFound("Pedido não encontrado.");

        var response = ToResponse(order);

        return Ok(response);
    }

    [HttpPut("{id:guid}/status")]
    public async Task<ActionResult<OrderResponse>> UpdateOrderStatus(
        Guid id,
        UpdateOrderStatusRequest request)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var order = await _context.Orders
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == id && o.StoreId == storeId.Value);

        if (order is null)
            return NotFound("Pedido não encontrado.");

        if (!Enum.IsDefined(typeof(OrderStatus), request.Status))
            return BadRequest("Status inválido.");

        order.Status = request.Status;

        await _context.SaveChangesAsync();

        var response = ToResponse(order);

        return Ok(response);
    }

    private static OrderResponse ToResponse(Order order)
    {
        return new OrderResponse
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