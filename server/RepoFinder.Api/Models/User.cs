namespace RepoFinder.Api.Models;

public record User
{
    public required Guid Id { get; init; }

    public required string Username { get; init; }

    public required string PasswordHash { get; init; }
}