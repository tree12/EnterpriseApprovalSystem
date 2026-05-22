using ERAWFlow.Application.AuditLogs.Queries.GetAuditLogs;
using ERAWFlow.Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERAWFlow.WebApi.Controllers;

[Authorize]
public sealed class AuditLogsController : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PaginatedList<AuditLogDto>>> List(
        [FromQuery] string? entityName = null,
        [FromQuery] string? entityId = null,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
        => Ok(await Mediator.Send(new GetAuditLogsQuery(entityName, entityId, pageNumber, pageSize), cancellationToken));
}
