using System.ComponentModel.DataAnnotations;

namespace RepoFinder.Api.DTOs;

public class LoginRequestDto
{
    [Required]
    [MaxLength(50)]
    public required string Username { get; init; }

    [Required]
    [MaxLength(128)]
    public required string Password { get; init; }
}