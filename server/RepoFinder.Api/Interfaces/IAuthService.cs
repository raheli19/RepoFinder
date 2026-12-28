using RepoFinder.Api.DTOs;

namespace RepoFinder.Api.Interfaces;

public interface IAuthService
{
    LoginResponseDto? Login(LoginRequestDto request);

    void Logout(Guid sessionId);
}