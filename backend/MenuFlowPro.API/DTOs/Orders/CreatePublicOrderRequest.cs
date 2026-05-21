using MenuFlowPro.API.Models;

namespace MenuFlowPro.API.DTOs.Orders;

public class CreatePublicOrderRequest
{
    public string CustomerName { get; set; } = string.Empty;

    public string CustomerPhone { get; set; } = string.Empty;

    public string? CustomerAddress { get; set; }

    public string? Observation { get; set; }

    public PaymentMethod PaymentMethod { get; set; }

    public DeliveryType DeliveryType { get; set; }

    public decimal DeliveryFee { get; set; }

    public List<CreatePublicOrderItemRequest> Items { get; set; } = new();
}

public class CreatePublicOrderItemRequest
{
    public Guid ProductId { get; set; }

    public int Quantity { get; set; }

    public string? Observation { get; set; }
}