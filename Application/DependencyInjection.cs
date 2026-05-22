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
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));// logging behavior สำหรับบันทึกข้อมูลการทำงานของระบบ เช่น การเรียกใช้งาน command/query, ผลลัพธ์ที่ได้, เวลาในการประมวลผล เป็นต้น เพื่อใช้ในการตรวจสอบและวิเคราะห์ประสิทธิภาพของระบบ
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(AuthorizationBehavior<,>));
        services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>));

        // DBContext เป้น scope AuditLogger และ ApprovalChainResolver จึงต้องเป็น scope ด้วยเช่นกัน เป็น singleton ไม่ได้
        services.AddScoped<AuditLogger>();//Logger สำหรับบันทึกการกระทำต่างๆ ที่เกิดขึ้นในระบบ เช่น การสร้างเอกสาร การอนุมัติ การปฏิเสธ เป็นต้น เพื่อใช้ในการตรวจสอบย้อนหลังและวิเคราะห์พฤติกรรมของผู้ใช้
        services.AddScoped<ApprovalChainResolver>();// Resolver สำหรับกำหนดลำดับการอนุมัติในกระบวนการอนุมัติ เช่น ใครเป็นผู้อนุมัติคนแรก ใครเป็นผู้อนุมัติคนที่สอง เป็นต้น เพื่อให้ระบบสามารถทำงานได้อย่างถูกต้องและมีประสิทธิภาพ

        return services;
    }
}
