using ERAWFlow.Application.Common.Models;

namespace ERAWFlow.Application.Common.Interfaces;

public interface IIdentityService
{
    Task<AuthenticatedUserDto?> AuthenticateAsync(string email, string password, CancellationToken cancellationToken);
    string GenerateAccessToken(AuthenticatedUserDto user);
    string HashPassword(string plainText);
    bool VerifyPassword(string plainText, string hash);
}
