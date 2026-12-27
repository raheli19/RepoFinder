using System.Text.Json;
using System.Text.Json.Serialization;

namespace RepoFinder.Api.Models;

public class GitHubSearchResponse
{
    [JsonPropertyName("total_count")]
    public int TotalCount { get; set; }

    [JsonPropertyName("incomplete_results")]
    public bool IncompleteResults { get; set; }

    [JsonPropertyName("items")]
    public JsonElement[] Items { get; set; } = [];
}