using RepoFinder.Api.Models;

namespace RepoFinder.Api.Interfaces;

public interface IUserStore
{
    User? GetByUsername(string username);
}