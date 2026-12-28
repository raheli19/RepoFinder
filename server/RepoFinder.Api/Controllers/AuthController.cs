using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RepoFinder.Api.DTOs;
using RepoFinder.Api.Interfaces;

namespace RepoFinder.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [AllowAnonymous]
    [HttpPost("login")]
    public ActionResult<LoginResponseDto> Login(
        [FromBody] LoginRequestDto request)
    {
        var response = _authService.Login(request);

        if (response is null)
        {
            return Problem(
                statusCode: StatusCodes.Status401Unauthorized,
                title: "Authentication failed",
                detail: "Invalid username or password.");
        }

        return Ok(response);
    }

    [Authorize]
    [HttpPost("logout")]
    public IActionResult Logout()
    {
        var sessionId = User.FindFirst("sid")?.Value;

        if (!Guid.TryParse(sessionId, out var parsedSessionId))
        {
            return Unauthorized();
        }

        _authService.Logout(parsedSessionId);

        return NoContent();
    }
}