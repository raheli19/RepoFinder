using System.Collections.Concurrent;
using System.Text.Json;

namespace RepoFinder.Api.Sessions;

public class UserSession
{
    public required Guid SessionId { get; init; }

    public required Guid UserId { get; init; }

    public required DateTimeOffset CreatedAt { get; init; }

    public required DateTimeOffset ExpiresAt { get; init; }

    // Preserve the complete GitHub repository payload for each bookmark.
    public ConcurrentDictionary<long, JsonElement> Bookmarks { get; } = new();
}