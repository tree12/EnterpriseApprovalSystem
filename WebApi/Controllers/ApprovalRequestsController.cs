using ERAWFlow.Application.ApprovalRequests.Commands.AddAttachment;
using ERAWFlow.Application.ApprovalRequests.Commands.ApproveRequest;
using ERAWFlow.Application.ApprovalRequests.Commands.CreateDraft;
using ERAWFlow.Application.ApprovalRequests.Commands.ProcessPayment;
using ERAWFlow.Application.ApprovalRequests.Commands.RejectRequest;
using ERAWFlow.Application.ApprovalRequests.Commands.SubmitRequest;
using ERAWFlow.Application.ApprovalRequests.Commands.UpdateDraft;
using ERAWFlow.Application.ApprovalRequests.Queries.GetRequestDetail;
using ERAWFlow.Application.ApprovalRequests.Queries.GetRequests;
using ERAWFlow.Application.Common.Models;
using ERAWFlow.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ERAWFlow.WebApi.Controllers;

[Authorize]
public sealed class ApprovalRequestsController : ApiControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PaginatedList<ApprovalRequestSummaryDto>>> List(
        [FromQuery] RequestScope scope = RequestScope.Mine,
        [FromQuery] RequestStatus? status = null,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
        => Ok(await Mediator.Send(new GetRequestsQuery(scope, status, pageNumber, pageSize), cancellationToken));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ApprovalRequestDetailDto>> Get(int id, CancellationToken cancellationToken)
        => Ok(await Mediator.Send(new GetRequestDetailQuery(id), cancellationToken));

    [HttpPost]
    public async Task<ActionResult<int>> CreateDraft([FromBody] CreateDraftCommand command, CancellationToken cancellationToken)
    {
        var id = await Mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(Get), new { id }, id);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateDraft(int id, [FromBody] UpdateDraftCommand command, CancellationToken cancellationToken)
    {
        if (id != command.Id) return BadRequest("Route id and body id do not match.");
        await Mediator.Send(command, cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:int}/submit")]
    public async Task<IActionResult> Submit(int id, CancellationToken cancellationToken)
    {
        await Mediator.Send(new SubmitRequestCommand(id), cancellationToken);
        return NoContent();
    }

    public sealed record ApproveBody(string? Comment);
    [HttpPost("{id:int}/approve")]
    public async Task<IActionResult> Approve(int id, [FromBody] ApproveBody body, CancellationToken cancellationToken)
    {
        await Mediator.Send(new ApproveRequestCommand(id, body.Comment), cancellationToken);
        return NoContent();
    }

    public sealed record RejectBody(string Reason);
    [HttpPost("{id:int}/reject")]
    public async Task<IActionResult> Reject(int id, [FromBody] RejectBody body, CancellationToken cancellationToken)
    {
        await Mediator.Send(new RejectRequestCommand(id, body.Reason), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:int}/pay")]
    public async Task<IActionResult> Pay(int id, CancellationToken cancellationToken)
    {
        await Mediator.Send(new ProcessPaymentCommand(id), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:int}/attachments")]
    [RequestSizeLimit(11 * 1024 * 1024)]
    public async Task<ActionResult<int>> Upload(int id, IFormFile file, CancellationToken cancellationToken)
    {
        if (file is null || file.Length == 0) return BadRequest("File is required.");

        await using var stream = file.OpenReadStream();
        var attachmentId = await Mediator.Send(
            new AddAttachmentCommand(id, file.FileName, file.ContentType, file.Length, stream),
            cancellationToken);

        return Ok(attachmentId);
    }
}
