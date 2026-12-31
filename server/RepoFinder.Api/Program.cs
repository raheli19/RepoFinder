using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Services;
using RepoFinder.Api.ExceptionHandlers;
using RepoFinder.Api.Configuration;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using RepoFinder.Api.Sessions;
using Microsoft.AspNetCore.Identity;
using RepoFinder.Api.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Net.Http.Headers;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
// Bind and validate JWT configuration at application startup.
builder.Services.AddOptions<JwtSettings>()
    .Bind(builder.Configuration.GetSection(JwtSettings.SectionName))
    .Validate(settings => !string.IsNullOrWhiteSpace(settings.SecretKey),
        "JWT secret key is required.")
    .Validate(settings => !string.IsNullOrWhiteSpace(settings.Issuer),
        "JWT issuer is required.")
    .Validate(settings => !string.IsNullOrWhiteSpace(settings.Audience),
        "JWT audience is required.")
    .Validate(settings => settings.ExpirationMinutes > 0,
        "JWT expiration must be positive.")
    .Validate(settings =>
    !string.IsNullOrWhiteSpace(settings.SecretKey) &&
    Convert.TryFromBase64String(settings.SecretKey, new byte[32], out var length)
    && length == 32,
    "JWT secret key must be a valid 256-bit Base64 key.")
    .ValidateOnStart();

// Configure JWT bearer authentication.
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer();

builder.Services.AddAuthorization();

builder.Services
    .AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
    .Configure<IOptions<JwtSettings>>((options, jwtOptions) =>
    {
        var settings = jwtOptions.Value;
        options.MapInboundClaims = false;

        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = settings.Issuer,

            ValidateAudience = true,
            ValidAudience = settings.Audience,

            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),

            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(
                Convert.FromBase64String(settings.SecretKey)),

            ValidAlgorithms = [SecurityAlgorithms.HmacSha256]
        };
        // Reject tokens associated with expired or revoked sessions.
        options.Events = new JwtBearerEvents
        {
            OnTokenValidated = context =>
            {
                var sessionStore = context.HttpContext.RequestServices
                    .GetRequiredService<ISessionStore>();

                var userId = context.Principal?
                    .FindFirst(JwtRegisteredClaimNames.Sub)?.Value;

                var sessionId = context.Principal?
                    .FindFirst("sid")?.Value;

                if (!Guid.TryParse(userId, out var parsedUserId) ||
                    !Guid.TryParse(sessionId, out var parsedSessionId) ||
                    !sessionStore.IsSessionValid(parsedSessionId, parsedUserId))
                {
                    context.Fail("Invalid or expired session.");
                }

                return Task.CompletedTask;
            }
        };
    });
builder.Services.AddSingleton<IRepositoryCache, RepositoryCache>();

var githubToken = builder.Configuration["GitHub:Token"]?.Trim();
// Configure the HTTP client for GitHub API requests.
builder.Services.AddHttpClient<IGitHubService, GitHubService>(client =>
{
    client.BaseAddress = new Uri("https://api.github.com/");
    client.DefaultRequestHeaders.UserAgent.ParseAdd("RepoFinder/1.0");
    client.DefaultRequestHeaders.Accept.ParseAdd("application/vnd.github+json");
    client.Timeout = TimeSpan.FromSeconds(15);

    // Authenticate GitHub requests when a token is configured.
    if (!string.IsNullOrWhiteSpace(githubToken))
    {
        client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", githubToken);
    }
});

// Register centralized exception handling.
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
builder.Services.AddScoped<ITokenService, TokenService>();
// Register the custom in-memory session store.
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<ISessionStore, InMemorySessionStore>();

// Register password hashing and demo user storage.
builder.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddSingleton<IUserStore, InMemoryUserStore>();

// Register authentication service.
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IBookmarkService, BookmarkService>();
var app = builder.Build();
app.UseExceptionHandler();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
