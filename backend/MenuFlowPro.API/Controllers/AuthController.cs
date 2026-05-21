using MenuFlowPro.API.Data;
using MenuFlowPro.API.DTOs.Auth;
using MenuFlowPro.API.Models;
using MenuFlowPro.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace MenuFlowPro.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly TokenService _tokenService;
    private readonly SlugService _slugService;
    private readonly IConfiguration _configuration;

    public AuthController(
        AppDbContext context,
        TokenService tokenService,
        SlugService slugService,
        IConfiguration configuration)
    {
        _context = context;
        _tokenService = tokenService;
        _slugService = slugService;
        _configuration = configuration;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest request)

    {
        var email = request.Email.Trim().ToLower();

        var emailAlreadyExists = await _context.Users.AnyAsync(u => u.Email == email);

        if (emailAlreadyExists)
            return BadRequest("Este e-mail já está cadastrado.");

        if (string.IsNullOrWhiteSpace(request.Name) ||
            string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password) ||
            string.IsNullOrWhiteSpace(request.StoreName) ||
            string.IsNullOrWhiteSpace(request.WhatsappNumber))
        {
            return BadRequest("Preencha todos os campos obrigatórios.");
        }

        var user = new User
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            Role = "Merchant",
            CreatedAt = DateTime.UtcNow
        };

        var slug = await _slugService.GenerateUniqueSlugAsync(request.StoreName);

        var store = new Store
        {
            Id = Guid.NewGuid(),
            OwnerUserId = user.Id,
            OwnerUser = user,
            Name = request.StoreName.Trim(),
            Slug = slug,
            WhatsappNumber = request.WhatsappNumber.Trim(),
            IsOpen = true,
            CreatedAt = DateTime.UtcNow
        };

        var subscription = new Subscription
        {
            Id = Guid.NewGuid(),
            StoreId = store.Id,
            Store = store,
            Status = SubscriptionStatus.Trial,
            TrialStartDate = DateTime.UtcNow,
            TrialEndDate = DateTime.UtcNow.AddDays(7),
            CreatedAt = DateTime.UtcNow
        };

        await _context.Users.AddAsync(user);
        await _context.Stores.AddAsync(store);
        await _context.Subscriptions.AddAsync(subscription);
        await _context.SaveChangesAsync();

        var token = _tokenService.GenerateToken(user, store);

        var publicBaseUrl = _configuration["App:PublicBaseUrl"] ?? "http://localhost:5173";

        var remainingDays = Math.Max(
            0,
            (int)Math.Ceiling((subscription.TrialEndDate - DateTime.UtcNow).TotalDays)
        );

        var response = new AuthResponse
        {
            Token = token,
            User = new UserResponse
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email
            },
            Store = new StoreResponse
            {
                Id = store.Id,
                Name = store.Name,
                Slug = store.Slug,
                PublicUrl = $"{publicBaseUrl}/{store.Slug}"
            },
            Subscription = new SubscriptionResponse
            {
                Status = subscription.Status.ToString(),
                TrialEndDate = subscription.TrialEndDate,
                RemainingDays = remainingDays
            }
        };

        return Ok(response);
    }
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest request)
    {
        var email = request.Email.Trim().ToLower();

        if (string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest("E-mail e senha são obrigatórios.");
        }

        var user = await _context.Users
            .Include(u => u.Store)
                .ThenInclude(s => s!.Subscription)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user is null)
            return Unauthorized("E-mail ou senha inválidos.");

        var passwordIsValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);

        if (!passwordIsValid)
            return Unauthorized("E-mail ou senha inválidos.");

        if (user.Store is null)
            return BadRequest("Usuário não possui loja vinculada.");

        if (user.Store.Subscription is null)
            return BadRequest("Loja não possui assinatura vinculada.");

        var subscription = user.Store.Subscription;

        if (subscription.Status == SubscriptionStatus.Trial &&
            subscription.TrialEndDate < DateTime.UtcNow)
        {
            subscription.Status = SubscriptionStatus.Expired;
            await _context.SaveChangesAsync();
        }

        var token = _tokenService.GenerateToken(user, user.Store);

        var publicBaseUrl = _configuration["App:PublicBaseUrl"] ?? "http://localhost:5173";

        var remainingDays = Math.Max(
            0,
            (int)Math.Ceiling((subscription.TrialEndDate - DateTime.UtcNow).TotalDays)
        );

        var response = new AuthResponse
        {
            Token = token,
            User = new UserResponse
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email
            },
            Store = new StoreResponse
            {
                Id = user.Store.Id,
                Name = user.Store.Name,
                Slug = user.Store.Slug,
                PublicUrl = $"{publicBaseUrl}/{user.Store.Slug}"
            },
            Subscription = new SubscriptionResponse
            {
                Status = subscription.Status.ToString(),
                TrialEndDate = subscription.TrialEndDate,
                RemainingDays = remainingDays
            }
        };

        return Ok(response);
    }
}