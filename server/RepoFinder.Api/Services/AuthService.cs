using Microsoft.AspNetCore.Identity;
using RepoFinder.Api.DTOs;
using RepoFinder.Api.Interfaces;
using RepoFinder.Api.Models;
using RepoFinder.Api.Sessions;

namespace RepoFinder.Api.Services;

public class AuthService : IAuthService
{
    private readonly IUserStore _userStore;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly ISessionStore _sessionStore;
    private readonly ITokenService _tokenService;

    public AuthService(
        IUserStore userStore,
        IPasswordHasher<User> passwordHasher,
        ISessionStore sessionStore,
        ITokenService tokenService)
    {
        _userStore = userStore;
        _passwordHasher = passwordHasher;
        _sessionStore = sessionStore;
        _tokenService = tokenService;
    }

    public LoginResponseDto? Login(LoginRequestDto request)
    {
        var user = _userStore.GetByUsername(request.Username.Trim());

        if (user is null)
        {
            return null;
        }

        var verificationResult = _passwordHasher.VerifyHashedPassword(
            user,
            user.PasswordHash,
            request.Password);

        if (verificationResult == PasswordVerificationResult.Failed)
        {
            return null;
        }

        // Create a new session for each successful login.
        var session = _sessionStore.CreateSession(user.Id);

        return _tokenService.GenerateToken(user, session.SessionId);
    }

    public void Logout(Guid sessionId)
    {
        _sessionStore.RemoveSession(sessionId);
    }
}