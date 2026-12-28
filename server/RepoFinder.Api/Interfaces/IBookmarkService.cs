using RepoFinder.Api.DTOs;
using RepoFinder.Api.Sessions;

namespace RepoFinder.Api.Interfaces;

public interface IBookmarkService
{
    IReadOnlyList<RepositoryDto> GetBookmarks(UserSession session);

    RepositoryDto? AddBookmark(UserSession session, long repositoryId);

    bool RemoveBookmark(UserSession session, long repositoryId);
}