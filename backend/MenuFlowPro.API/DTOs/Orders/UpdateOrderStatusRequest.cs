using MenuFlowPro.API.Models;

namespace MenuFlowPro.API.DTOs.Orders;

public class UpdateOrderStatusRequest
{
    public OrderStatus Status { get; set; }
}