using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Services;
using ERAWFlow.Domain.Enums;
using MediatR;

namespace ERAWFlow.Application.Auth.Commands.Login;

public sealed class LoginCommandHandler : IRequestHandler<LoginCommand, LoginResponse>
{
    private readonly IIdentityService _identity;
    private readonly IApplicationDbContext _db;
    private readonly AuditLogger _audit;

    public LoginCommandHandler(IIdentityService identity, IApplicationDbContext db, AuditLogger audit)
    {
        _identity = identity;
        _db = db;
        _audit = audit;
    }

    public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await _identity.AuthenticateAsync(request.Email, request.Password, cancellationToken)
            ?? throw new ForbiddenAccessException("Invalid email or password.");

        var token = _identity.GenerateAccessToken(user);

        _audit.Log(AuditActionType.Login, nameof(Domain.Entities.Employee), user.Id.ToString(), notes: $"User {user.Email} logged in");
        await _db.SaveChangesAsync(cancellationToken);

        return new LoginResponse(token, user.Id, user.FullName, user.Email, user.Roles, user.Permissions);
    }
}
