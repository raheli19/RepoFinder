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
            var password = account.Value;

            if (string.IsNullOrWhiteSpace(username) ||
                string.IsNullOrWhiteSpace(password))
            {
                throw new InvalidOperationException(
                    "Demo account credentials are missing.");
            }

            var user = new User
            {
                Id = Guid.NewGuid(),
                Username = username,
                PasswordHash = string.Empty
            };

            // Store only the hashed password in the user dictionary.
            _users.Add(username, user with
            {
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