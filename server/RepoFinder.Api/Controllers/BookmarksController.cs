using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RepoFinder.Api.DTOs;
using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Sessions;

namespace RepoFinder.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/bookmarks")]
public class BookmarksController : ControllerBase
{
    private readonly IBookmarkService _bookmarkService;
    private readonly ISessionStore _sessionStore;

    public BookmarksController(
        IBookmarkService bookmarkService,
        ISessionStore sessionStore)
    {
        _bookmarkService = bookmarkService;
        _sessionStore = sessionStore;
    }

    [HttpGet]
    public ActionResult<IReadOnlyList<RepositoryDto>> GetBookmarks()
    {
        var session = GetCurrentSession();

        if (session is null)
        {
            return Unauthorized();
        }

        return Ok(_bookmarkService.GetBookmarks(session));
    }

    [HttpPost]
    public ActionResult<RepositoryDto> AddBookmark(
        [FromBody] AddBookmarkRequestDto request)
    {
        var session = GetCurrentSession();

        if (session is null)
        {
            return Unauthorized();
        }

        var bookmark = _bookmarkService.AddBookmark(
            session, request.RepositoryId);

        if (bookmark is null)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Repository not found",
                detail: "The search result may have expired. Please search again.");
        }

        return Ok(bookmark);
    }

    [HttpDelete("{id:long}")]
    public IActionResult RemoveBookmark([FromRoute] long id)
    {
        var session = GetCurrentSession();

        if (session is null)
        {
            return Unauthorized();
        }

        var removed = _bookmarkService.RemoveBookmark(session, id);

        if (!removed)
        {
            return Problem(
                statusCode: StatusCodes.Status404NotFound,
                title: "Bookmark not found",
                detail: "The requested bookmark does not exist.");
        }

        return NoContent();
    }

    // Retrieve the session associated with the authenticated JWT.
    private UserSession? GetCurrentSession()
    {
        var sessionId = User.FindFirst("sid")?.Value;

        return Guid.TryParse(sessionId, out var parsedSessionId)
            ? _sessionStore.GetSession(parsedSessionId)
            : null;
    }
}