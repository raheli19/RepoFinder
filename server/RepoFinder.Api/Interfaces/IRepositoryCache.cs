using System.Text.Json;

namespace RepoFinder.Api.Interfaces;

public interface IRepositoryCache
{
    void StoreRepositories(Guid sessionId, JsonElement[] repositories);

    JsonElement? GetRepository(Guid sessionId, long repositoryId);
}