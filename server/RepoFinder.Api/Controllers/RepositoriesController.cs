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

    public RepositoriesController(IGitHubService gitHubService)
    {
        _gitHubService = gitHubService;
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

        var result = await _gitHubService.SearchRepositoriesAsync(
            q.Trim(), page, perPage, cancellationToken);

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