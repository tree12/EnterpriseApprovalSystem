using ERAWFlow.Application.Dashboard.Queries.GetDashboardMetrics;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERAWFlow.WebApi.Controllers;

[Authorize]
public sealed class DashboardController : ApiControllerBase
{
    [HttpGet("metrics")]
    public async Task<ActionResult<DashboardMetricsDto>> Metrics(CancellationToken cancellationToken)
        => Ok(await Mediator.Send(new GetDashboardMetricsQuery(), cancellationToken));
}
