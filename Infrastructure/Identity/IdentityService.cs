using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Models;
using ERAWFlow.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace ERAWFlow.Infrastructure.Identity;

public sealed class IdentityService : IIdentityService
{
    public const string PermissionClaimType = "perm";

    private readonly ApplicationDbContext _db;
    private readonly IDateTime _clock;
    private readonly JwtOptions _options;

    public IdentityService(ApplicationDbContext db, IDateTime clock, IOptions<JwtOptions> options)
    {
        _db = db;
        _clock = clock;
        _options = options.Value;
    }

    public async Task<AuthenticatedUserDto?> AuthenticateAsync(string email, string password, CancellationToken cancellationToken)
    {
        var user = await _db.Employees
            .AsNoTracking()
            .Include(e => e.EmployeeRoles).ThenInclude(er => er.Role).ThenInclude(r => r.Permissions)
            .FirstOrDefaultAsync(e => e.Email == email && e.IsActive, cancellationToken);

        if (user is null) return null;
        if (!VerifyPassword(password, user.PasswordHash)) return null;

        var roles = user.EmployeeRoles.Select(er => er.Role.Name).Distinct().ToList();
        var permissions = user.EmployeeRoles
            .SelectMany(er => er.Role.Permissions.Select(p => p.PermissionKey))
            .Distinct()
            .ToList();

        return new AuthenticatedUserDto(user.Id, user.Email, user.FullName, user.DepartmentId, roles, permissions);
    }

    public string GenerateAccessToken(AuthenticatedUserDto user)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new(JwtRegisteredClaimNames.Email, user.Email),
            new(ClaimTypes.Name, user.FullName)
        };

        foreach (var role in user.Roles)
            claims.Add(new Claim(ClaimTypes.Role, role));
        foreach (var permission in user.Permissions)
            claims.Add(new Claim(PermissionClaimType, permission));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_options.SigningKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var now = _clock.UtcNow;

        var token = new JwtSecurityToken(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            notBefore: now,
            expires: now.AddMinutes(_options.AccessTokenMinutes),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string HashPassword(string plainText) => BCrypt.Net.BCrypt.HashPassword(plainText, workFactor: 12);

    public bool VerifyPassword(string plainText, string hash)
    {
        try { return BCrypt.Net.BCrypt.Verify(plainText, hash); }
        catch { return false; }
    }
}
