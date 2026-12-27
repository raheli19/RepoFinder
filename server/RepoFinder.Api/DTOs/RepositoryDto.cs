namespace RepoFinder.Api.DTOs;

public class RepositoryDto
{
    public long Id { get; init; }

    public required string Name { get; init; }

    public required string OwnerName { get; init; }

    public required string OwnerAvatarUrl { get; init; }

    public required string HtmlUrl { get; init; }

    public string? Description { get; init; }

    public string? Language { get; init; }

    public int Stars { get; init; }
}