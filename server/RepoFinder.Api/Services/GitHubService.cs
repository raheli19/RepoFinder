using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Models;

namespace RepoFinder.Api.Services;

public class GitHubService : IGitHubService
{
    private readonly HttpClient _httpClient;

    public GitHubService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<GitHubSearchResponse> SearchRepositoriesAsync(
        string query,
        int page = 1,
        int perPage = 12,
        CancellationToken cancellationToken = default)
    {
        var encodedQuery = Uri.EscapeDataString(query);

        var url = $"search/repositories?q={encodedQuery}&page={page}&per_page={perPage}";

        var response = await _httpClient
            .GetFromJsonAsync<GitHubSearchResponse>(url, cancellationToken);

        return response
            ?? throw new InvalidOperationException("GitHub returned an empty response.");
    }
}