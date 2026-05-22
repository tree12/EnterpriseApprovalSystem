using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using ERAWFlow.Application.Common.Interfaces;
using Microsoft.AspNetCore.Http;

namespace ERAWFlow.Infrastructure.Identity;

public sealed class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _accessor;
    private readonly Lazy<HashSet<string>> _permissions;

    public CurrentUserService(IHttpContextAccessor accessor)
    {
        _accessor = accessor;
        _permissions = new Lazy<HashSet<string>>(LoadPermissions);
    }

    public int? UserId
    {
        get
        {
            var sub = _accessor.HttpContext?.User?.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
                      ?? _accessor.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(sub, out var id) ? id : null;
        }
    }

    public string? Email =>
        _accessor.HttpContext?.User?.FindFirst(JwtRegisteredClaimNames.Email)?.Value
        ?? _accessor.HttpContext?.User?.FindFirst(ClaimTypes.Email)?.Value;

    public IReadOnlyCollection<string> Permissions => _permissions.Value;

    public bool IsAuthenticated => _accessor.HttpContext?.User?.Identity?.IsAuthenticated == true;

    public bool HasPermission(string permission) => _permissions.Value.Contains(permission);

    private HashSet<string> LoadPermissions()
    {
        var principal = _accessor.HttpContext?.User;
        if (principal is null) return new HashSet<string>();

        return principal.FindAll(IdentityService.PermissionClaimType)
            .Select(c => c.Value)
            .ToHashSet(StringComparer.Ordinal);
    }
}
