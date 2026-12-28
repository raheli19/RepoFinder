using RepoFinder.Api.DTOs;
using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Mappers;
using RepoFinder.Api.Sessions;

namespace RepoFinder.Api.Services;

public class BookmarkService : IBookmarkService
{
    private readonly IRepositoryCache _repositoryCache;

    public BookmarkService(IRepositoryCache repositoryCache)
    {
        _repositoryCache = repositoryCache;
    }

    public IReadOnlyList<RepositoryDto> GetBookmarks(UserSession session)
    {
        return session.Bookmarks.Values
            .Select(RepositoryMapper.ToDto)
            .OrderBy(repository => repository.Name)
            .ToList();
    }

    public RepositoryDto? AddBookmark(
        UserSession session,
        long repositoryId)
    {
        // Return the existing bookmark if already saved.
        if (session.Bookmarks.TryGetValue(repositoryId, out var existing))
        {
            return RepositoryMapper.ToDto(existing);
        }

        var repository = _repositoryCache.GetRepository(
            session.SessionId, repositoryId);

        if (repository is null)
        {
            return null;
        }

        // Store the complete GitHub payload in the user's session.
        var bookmark = session.Bookmarks.GetOrAdd(
            repositoryId, repository.Value.Clone());

        return RepositoryMapper.ToDto(bookmark);
    }

    public bool RemoveBookmark(UserSession session, long repositoryId)
    {
        return session.Bookmarks.TryRemove(repositoryId, out _);
    }
}