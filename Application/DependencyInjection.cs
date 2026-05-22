using System.Reflection;
using ERAWFlow.Application.Common.Behaviors;
using ERAWFlow.Application.Common.Services;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace ERAWFlow.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = Assembly.GetExecutingAssembly();
        // ใช้ MediatR เป็น infrastructure ของ CQRS
        // CQRS คือ Concept/Pattern สำหรับแยก Read กับ Write,  MediatR คือ Library ที่ช่วย implement pattern นี้ได้ง่ายขึ้น
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(assembly));
        services.AddValidatorsFromAssembly(assembly);

        // Add middleware for MediatR Pipeline for all command/query
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(AuthorizationBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        services.AddScoped<AuditLogger>();
        services.AddScoped<ApprovalChainResolver>();

        return services;
    }
}
