using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Models;
using System.Net;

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

        using var response = await _httpClient.GetAsync(url, cancellationToken);
        // GitHub may return either 403 or 429 when rate limits are exceeded.
        if (response.StatusCode == HttpStatusCode.Forbidden &&
            (response.Headers.RetryAfter is not null ||
             (response.Headers.TryGetValues("X-RateLimit-Remaining", out var values)
              && values.Contains("0"))))
        {
            throw new HttpRequestException(
                "GitHub API rate limit exceeded.",
                null,
                HttpStatusCode.TooManyRequests);
        }

        response.EnsureSuccessStatusCode();

        var result = await response.Content
            .ReadFromJsonAsync<GitHubSearchResponse>(
                cancellationToken: cancellationToken);

        return result
            ?? throw new InvalidOperationException(
                "GitHub returned an empty response.");
    }
}
