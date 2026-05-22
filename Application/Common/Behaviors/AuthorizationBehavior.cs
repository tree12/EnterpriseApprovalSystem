using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Application.Common.Interfaces;
using ERAWFlow.Application.Common.Security;
using MediatR;

namespace ERAWFlow.Application.Common.Behaviors;

public sealed class AuthorizationBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
    where TRequest : notnull
{
    private readonly ICurrentUserService _currentUser;

    public AuthorizationBehavior(ICurrentUserService currentUser) => _currentUser = currentUser;

    public Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
    {
        var attributes = request.GetType().GetCustomAttributes(typeof(RequirePermissionAttribute), inherit: true);
        if (attributes.Length == 0)
            return next();

        if (!_currentUser.IsAuthenticated)
            throw new ForbiddenAccessException("Authentication is required.");

        foreach (RequirePermissionAttribute attr in attributes)
        {
            foreach (var permission in attr.Permissions)
            {
                if (!_currentUser.HasPermission(permission))
                    throw new ForbiddenAccessException($"Missing required permission: {permission}");
            }
        }

        return next();
    }
}
