using System.Text.Json;
using RepoFinder.Api.DTOs;

namespace RepoFinder.Api.Mappers;

public static class RepositoryMapper
{
    public static RepositoryDto ToDto(JsonElement repository)
    {
        var owner = repository.GetProperty("owner");

        return new RepositoryDto
        {
            Id = repository.GetProperty("id").GetInt64(),
            Name = repository.GetProperty("name").GetString()!,
            OwnerName = owner.GetProperty("login").GetString()!,
            OwnerAvatarUrl = owner.GetProperty("avatar_url").GetString()!,
            HtmlUrl = repository.GetProperty("html_url").GetString()!,
            Description = repository.GetProperty("description").GetString(),
            Language = repository.GetProperty("language").GetString(),
            Stars = repository.GetProperty("stargazers_count").GetInt32()
        };
    }
}