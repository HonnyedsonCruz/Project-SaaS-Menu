using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Products;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MenuFlowPro.API.Services;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly SubscriptionGuardService _subscriptionGuardService;

    public ProductsController(
        AppDbContext context,
        SubscriptionGuardService subscriptionGuardService)
    {
        _context = context;
        _subscriptionGuardService = subscriptionGuardService;
    }

    [HttpGet]
    public async Task<ActionResult<List<ProductResponse>>> GetProducts()
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var products = await _context.Products
            .Include(p => p.Category)
            .Where(p => p.StoreId == storeId.Value)
            .OrderBy(p => p.Category != null ? p.Category.SortOrder : 999)
            .ThenBy(p => p.Name)
            .Select(p => new ProductResponse
            {
                Id = p.Id,
                CategoryId = p.CategoryId,
                CategoryName = p.Category != null ? p.Category.Name : null,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                ImageUrl = p.ImageUrl,
                IsAvailable = p.IsAvailable,
                CreatedAt = p.CreatedAt,
                UpdatedAt = p.UpdatedAt
            })
            .ToListAsync();

        return Ok(products);
    }

    [HttpPost]
    public async Task<ActionResult<ProductResponse>> CreateProduct(CreateProductRequest request)
    {
        
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");

        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("O nome do produto é obrigatório.");

        if (request.Price < 0)
            return BadRequest("O preço do produto não pode ser negativo.");

        if (request.CategoryId is not null)
        {
            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId.Value && c.StoreId == storeId.Value);

            if (!categoryExists)
                return BadRequest("Categoria inválida para esta loja.");
        }

        var product = new Product
        {
            Id = Guid.NewGuid(),
            StoreId = storeId.Value,
            CategoryId = request.CategoryId,
            Name = request.Name.Trim(),
            Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim(),
            Price = request.Price,
            ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim(),
            IsAvailable = request.IsAvailable,
            CreatedAt = DateTime.UtcNow
        };

        await _context.Products.AddAsync(product);
        await _context.SaveChangesAsync();

        var productWithCategory = await _context.Products
            .Include(p => p.Category)
            .FirstAsync(p => p.Id == product.Id);

        var response = ToResponse(productWithCategory);

        return CreatedAtAction(nameof(GetProducts), new { id = product.Id }, response);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ProductResponse>> UpdateProduct(Guid id, UpdateProductRequest request)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("O nome do produto é obrigatório.");

        if (request.Price < 0)
            return BadRequest("O preço do produto não pode ser negativo.");

        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id && p.StoreId == storeId.Value);

        if (product is null)
            return NotFound("Produto não encontrado.");

        if (request.CategoryId is not null)
        {
            var categoryExists = await _context.Categories
                .AnyAsync(c => c.Id == request.CategoryId.Value && c.StoreId == storeId.Value);

            if (!categoryExists)
                return BadRequest("Categoria inválida para esta loja.");
        }

        product.CategoryId = request.CategoryId;
        product.Name = request.Name.Trim();
        product.Description = string.IsNullOrWhiteSpace(request.Description) ? null : request.Description.Trim();
        product.Price = request.Price;
        product.ImageUrl = string.IsNullOrWhiteSpace(request.ImageUrl) ? null : request.ImageUrl.Trim();
        product.IsAvailable = request.IsAvailable;
        product.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        var productWithCategory = await _context.Products
            .Include(p => p.Category)
            .FirstAsync(p => p.Id == product.Id);

        var response = ToResponse(productWithCategory);

        return Ok(response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteProduct(Guid id)
    {
        
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");
        var product = await _context.Products
            .FirstOrDefaultAsync(p => p.Id == id && p.StoreId == storeId.Value);

        if (product is null)
            return NotFound("Produto não encontrado.");

        _context.Products.Remove(product);
        await _context.SaveChangesAsync();

        return NoContent();
    }

    private static ProductResponse ToResponse(Product product)
    {
        return new ProductResponse
        {
            Id = product.Id,
            CategoryId = product.CategoryId,
            CategoryName = product.Category?.Name,
            Name = product.Name,
            Description = product.Description,
            Price = product.Price,
            ImageUrl = product.ImageUrl,
            IsAvailable = product.IsAvailable,
            CreatedAt = product.CreatedAt,
            UpdatedAt = product.UpdatedAt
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