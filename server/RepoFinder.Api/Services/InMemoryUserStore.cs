using Microsoft.AspNetCore.Identity;
using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Models;

namespace RepoFinder.Api.Services;

public class InMemoryUserStore : IUserStore
{
    private readonly Dictionary<string, User> _users =
        new(StringComparer.OrdinalIgnoreCase);

    public InMemoryUserStore(
        IPasswordHasher<User> passwordHasher,
        IConfiguration configuration)
    {
        var accounts = configuration
            .GetSection("DemoAccounts")
            .GetChildren();

        foreach (var account in accounts)
        {
            var username = account.Key;
            var password = account.Value
                ?? throw new InvalidOperationException(
                    "Demo account password is missing.");

            var user = new User
            {
                Id = Guid.NewGuid(),
                Username = username,
                PasswordHash = string.Empty
            };

            _users.Add(username, new User
            {
                Id = user.Id,
                Username = username,
                PasswordHash = passwordHasher.HashPassword(user, password)
            });
        }

        if (_users.Count == 0)
        {
            throw new InvalidOperationException(
                "No demo accounts configured.");
        }
    }

    public User? GetByUsername(string username)
    {
        return _users.GetValueOrDefault(username);
    }
}