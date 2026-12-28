using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Options;
using RepoFinder.Api.Configuration;

namespace RepoFinder.Api.Sessions;

public class InMemorySessionStore : ISessionStore
{
    private readonly IMemoryCache _cache;
    private readonly JwtSettings _jwtSettings;

    public InMemorySessionStore(
        IMemoryCache cache,
        IOptions<JwtSettings> jwtSettings)
    {
        _cache = cache;
        _jwtSettings = jwtSettings.Value;
    }

    public UserSession CreateSession(Guid userId)
    {
        var now = DateTimeOffset.UtcNow;

        var session = new UserSession
        {
            SessionId = Guid.NewGuid(),
            UserId = userId,
            CreatedAt = now,
            ExpiresAt = now.AddMinutes(_jwtSettings.ExpirationMinutes)
        };

        // Automatically expire the session and its associated bookmarks.
        _cache.Set(session.SessionId, session, session.ExpiresAt);

        return session;
    }

    public UserSession? GetSession(Guid sessionId)
    {
        return _cache.Get<UserSession>(sessionId);
    }

    public bool IsSessionValid(Guid sessionId, Guid userId)
    {
        var session = GetSession(sessionId);

        return session is not null
            && session.UserId == userId
            && session.ExpiresAt > DateTimeOffset.UtcNow;
    }

    public void RemoveSession(Guid sessionId)
    {
        _cache.Remove(sessionId);
    }
}