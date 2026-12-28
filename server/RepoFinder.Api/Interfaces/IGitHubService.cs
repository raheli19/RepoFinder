using RepoFinder.Api.Models;

namespace RepoFinder.Api.Interfaces;

public interface IGitHubService
{
    Task<GitHubSearchResponse> SearchRepositoriesAsync(
        string query,
        int page = 1,
        int perPage = 12,
        CancellationToken cancellationToken = default);
}