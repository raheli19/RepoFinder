using System.Text.Json;
using Microsoft.Extensions.Caching.Memory;
using RepoFinder.Api.Interfaces;

namespace RepoFinder.Api.Services;

public sealed class RepositoryCache : IRepositoryCache, IDisposable
{
    private static readonly TimeSpan CacheDuration =
        TimeSpan.FromMinutes(5);

    // Use a dedicated cache to limit repository storage independently.
    private readonly MemoryCache _cache = new(
        new MemoryCacheOptions
        {
            SizeLimit = 500
        });

    public void StoreRepositories(
        Guid sessionId,
        JsonElement[] repositories)
    {
        foreach (var repository in repositories)
        {
            var repositoryId = repository.GetProperty("id").GetInt64();

            var options = new MemoryCacheEntryOptions()
                .SetAbsoluteExpiration(CacheDuration)
                .SetSize(1);

            _cache.Set(
                (sessionId, repositoryId),
                repository.Clone(),
                options);
        }
    }

    public JsonElement? GetRepository(Guid sessionId, long repositoryId)
    {
        return _cache.TryGetValue(
            (sessionId, repositoryId), out JsonElement repository)
            ? repository
            : null;
    }

    public void Dispose()
    {
        _cache.Dispose();
    }
}