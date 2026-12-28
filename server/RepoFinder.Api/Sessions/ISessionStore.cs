namespace RepoFinder.Api.Sessions;

public interface ISessionStore
{
    UserSession CreateSession(Guid userId);

    UserSession? GetSession(Guid sessionId);

    bool IsSessionValid(Guid sessionId, Guid userId);

    void RemoveSession(Guid sessionId);
}