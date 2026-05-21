using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Categories;
using MenuFlowPro.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MenuFlowPro.API.Services;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly SubscriptionGuardService _subscriptionGuardService;

    public CategoriesController(
        AppDbContext context,
        SubscriptionGuardService subscriptionGuardService)
    {
        _context = context;
        _subscriptionGuardService = subscriptionGuardService;
    }

    [HttpGet]
    public async Task<ActionResult<List<CategoryResponse>>> GetCategories()
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        var categories = await _context.Categories
            .Where(c => c.StoreId == storeId.Value)
            .OrderBy(c => c.SortOrder)
            .ThenBy(c => c.Name)
            .Select(c => new CategoryResponse
            {
                Id = c.Id,
                Name = c.Name,
                SortOrder = c.SortOrder,
                IsActive = c.IsActive,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

        return Ok(categories);
    }

    [HttpPost]
    public async Task<ActionResult<CategoryResponse>> CreateCategory(CreateCategoryRequest request)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");

        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("O nome da categoria é obrigatório.");
        
        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");

        var name = request.Name.Trim();

        var categoryAlreadyExists = await _context.Categories
            .AnyAsync(c => c.StoreId == storeId.Value && c.Name.ToLower() == name.ToLower());

        if (categoryAlreadyExists)
            return BadRequest("Já existe uma categoria com esse nome.");

        var category = new Category
        {
            Id = Guid.NewGuid(),
            StoreId = storeId.Value,
            Name = name,
            SortOrder = request.SortOrder,
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        await _context.Categories.AddAsync(category);
        await _context.SaveChangesAsync();

        var response = new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            SortOrder = category.SortOrder,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt
        };

        return CreatedAtAction(nameof(GetCategories), new { id = category.Id }, response);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CategoryResponse>> UpdateCategory(Guid id, UpdateCategoryRequest request)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");
        
        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");

        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest("O nome da categoria é obrigatório.");

        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == id && c.StoreId == storeId.Value);

        if (category is null)
            return NotFound("Categoria não encontrada.");

        var name = request.Name.Trim();

        var categoryAlreadyExists = await _context.Categories
            .AnyAsync(c =>
                c.StoreId == storeId.Value &&
                c.Id != id &&
                c.Name.ToLower() == name.ToLower());

        if (categoryAlreadyExists)
            return BadRequest("Já existe outra categoria com esse nome.");

        category.Name = name;
        category.SortOrder = request.SortOrder;
        category.IsActive = request.IsActive;

        await _context.SaveChangesAsync();

        var response = new CategoryResponse
        {
            Id = category.Id,
            Name = category.Name,
            SortOrder = category.SortOrder,
            IsActive = category.IsActive,
            CreatedAt = category.CreatedAt
        };

        return Ok(response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> DeleteCategory(Guid id)
    {
        var storeId = GetStoreIdFromToken();

        if (storeId is null)
            return Unauthorized("Token inválido: loja não encontrada.");
        
        var canUseSystem = await _subscriptionGuardService.CanStoreUseSystemAsync(storeId.Value);

        if (!canUseSystem)
            return StatusCode(402, "Seu teste grátis expirou ou sua assinatura está inativa.");

        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == id && c.StoreId == storeId.Value);

        if (category is null)
            return NotFound("Categoria não encontrada.");

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync();

        return NoContent();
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