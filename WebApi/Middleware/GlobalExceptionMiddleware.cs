using System.Text.Json;
using ERAWFlow.Application.Common.Exceptions;
using ERAWFlow.Domain.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace ERAWFlow.WebApi.Middleware;

public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;
    private readonly IHostEnvironment _env;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger, IHostEnvironment env)
    {
        _next = next;
        _logger = logger;
        _env = env;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await WriteProblemAsync(context, ex);
        }
    }

    private async Task WriteProblemAsync(HttpContext context, Exception ex)
    {
        var (status, title, detail, errors) = ex switch
        {
            AppValidationException vex => (StatusCodes.Status400BadRequest, "Validation failed.", "One or more validation errors occurred.", (IReadOnlyDictionary<string, string[]>?)vex.Errors),
            NotFoundException nf => (StatusCodes.Status404NotFound, "Resource not found.", nf.Message, null),
            ForbiddenAccessException fa => (StatusCodes.Status403Forbidden, "Forbidden.", fa.Message, null),
            InvalidWorkflowStateException iw => (StatusCodes.Status409Conflict, "Invalid workflow state.", iw.Message, null),
            BusinessRuleViolationException br => (StatusCodes.Status400BadRequest, "Business rule violation.", br.Message, null),
            _ => (StatusCodes.Status500InternalServerError, "Internal server error.", _env.IsDevelopment() ? ex.ToString() : "An unexpected error occurred.", null)
        };

        if (status >= 500)
            _logger.LogError(ex, "Unhandled exception while processing {Path}", context.Request.Path);
        else
            _logger.LogWarning("{Title}: {Detail}", title, detail);

        var problem = new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = detail,
            Type = $"https://httpstatuses.com/{status}",
            Instance = context.Request.Path
        };

        if (errors is not null)
            problem.Extensions["errors"] = errors;

        context.Response.Clear();
        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";

        var payload = JsonSerializer.Serialize(problem, new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase });
        await context.Response.WriteAsync(payload);
    }
}
