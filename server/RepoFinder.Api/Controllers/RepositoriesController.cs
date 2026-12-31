using Microsoft.AspNetCore.Mvc;
using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Mappers;
using Microsoft.AspNetCore.Authorization;

namespace RepoFinder.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/repositories")]
public class RepositoriesController : ControllerBase
{
    private readonly IGitHubService _gitHubService;
    private readonly IRepositoryCache _repositoryCache;

    public RepositoriesController(IGitHubService gitHubService, IRepositoryCache repositoryCache)
    {
        _gitHubService = gitHubService;
        _repositoryCache = repositoryCache;
    }

    [HttpGet("search")]
    public async Task<IActionResult> Search(
        [FromQuery] string q,
        [FromQuery] int page = 1,
        [FromQuery] int perPage = 12,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(q))
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid search query",
                detail: "Search query cannot be empty.");
        }

        if (page < 1 || perPage < 1 || perPage > 100)
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Invalid pagination parameters",
                detail: "Page must be greater than zero and perPage must be between 1 and 100.");
        }
        // GitHub only exposes the first 1,000 search results.
        if ((long)(page - 1) * perPage >= 1000)
        {
            return Problem(
                statusCode: StatusCodes.Status400BadRequest,
                title: "Pagination limit exceeded",
                detail: "GitHub only allows access to the first 1,000 results.");
        }

        var sessionId = User.FindFirst("sid")?.Value;

        if (!Guid.TryParse(sessionId, out var parsedSessionId))
        {
            return Unauthorized();
        }

        var result = await _gitHubService.SearchRepositoriesAsync(
            q.Trim(), page, perPage, cancellationToken);

        // Preserve the original GitHub payload before mapping to DTOs.
        _repositoryCache.StoreRepositories(parsedSessionId, result.Items);

        var repositories = result.Items
            .Select(RepositoryMapper.ToDto)
            .ToList();

        return Ok(new
        {
            result.TotalCount,
            result.IncompleteResults,
            Items = repositories
        });
    }
}