using System.ComponentModel.DataAnnotations;

namespace RepoFinder.Api.DTOs;

public class AddBookmarkRequestDto
{
    [Range(1, long.MaxValue)]
    public required long RepositoryId { get; init; }
}