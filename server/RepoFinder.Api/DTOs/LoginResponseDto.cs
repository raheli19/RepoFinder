namespace RepoFinder.Api.DTOs;

public class LoginResponseDto
{
    public required string AccessToken { get; init; }

    public required string Username { get; init; }

    public required DateTimeOffset ExpiresAt { get; init; }
}