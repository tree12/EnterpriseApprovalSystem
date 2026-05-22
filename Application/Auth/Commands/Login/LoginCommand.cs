using MediatR;

namespace ERAWFlow.Application.Auth.Commands.Login;

//Constructor force to fill — null safety at compile time. And Immutability (cannot set cmd.Email = "xxxx@example.com"; later)
public sealed record LoginCommand(string Email, string Password) : IRequest<LoginResponse>;

public sealed record LoginResponse(
    string AccessToken,
    int UserId,
    string FullName,
    string Email,
    IReadOnlyCollection<string> Roles,
    IReadOnlyCollection<string> Permissions);
