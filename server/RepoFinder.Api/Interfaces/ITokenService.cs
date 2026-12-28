using RepoFinder.Api.DTOs;
using RepoFinder.Api.Models;

namespace RepoFinder.Api.Interfaces;

public interface ITokenService
{
    LoginResponseDto GenerateToken(User user, Guid sessionId);
}