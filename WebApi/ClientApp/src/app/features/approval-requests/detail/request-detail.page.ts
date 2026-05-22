import { ChangeDetectionStrategy, Component, ViewChild, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { ApprovalRequestDetail } from '@core/models/approval-request.models';
import { Permissions } from '@core/models/permissions';
import { RequestStatus, isPending } from '@core/models/request-status.enum';
import { NotificationService } from '@core/notification/notification.service';

import { ConfirmDialogComponent } from '@shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { StatusBadgeComponent } from '@shared/components/status-badge/status-badge.component';
import { RequestTypeLabelPipe } from '@shared/pipes/request-type-label.pipe';
import { ThaiCurrencyPipe } from '@shared/pipes/thai-currency.pipe';

import { ApprovalRequestsApi } from '../approval-requests.api';
import { AttachmentListComponent } from '../components/attachment-list.component';
import { RejectDialogComponent } from '../components/reject-dialog.component';
import { WorkflowStepperComponent } from '../components/workflow-stepper.component';

// ---------------------------------------------------------------------------
// RequestDetailPage — the workflow control panel for a single request.
//
// Renders three columns of information:
//   • Header card: number, title, type, amount, status, requester
//   • Steps card:  vertical timeline of each approval step
//   • Side card:   justification + attachments + workflow actions
//
// Actions available depend on:
//   1. Current request state (Draft / Pending* / Approved / Rejected / Paid)
//   2. Permissions of the current user (Create / Approve / FinanceProcess)
//   3. Ownership (only the requester can edit/submit their own draft)
//
// All "is this action allowed?" rules are pulled into named `can*()` computeds
// so the template stays readable.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-request-detail-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DatePipe, RouterLink,
    PageHeaderComponent, LoadingSpinnerComponent, StatusBadgeComponent, ConfirmDialogComponent,
    AttachmentListComponent, RejectDialogComponent, WorkflowStepperComponent,
    RequestTypeLabelPipe, ThaiCurrencyPipe
  ],
  templateUrl: './request-detail.page.html'
})
export class RequestDetailPage {
  private readonly api    = inject(ApprovalRequestsApi);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth   = inject(AuthService);
  private readonly notify = inject(NotificationService);

  protected readonly Permissions = Permissions;

  protected readonly detail   = signal<ApprovalRequestDetail | null>(null);
  protected readonly isLoading = signal(true);
  protected readonly isWorking = signal(false);

  // Dialog visibility flags
  protected readonly showSubmitConfirm = signal(false);
  protected readonly showApproveConfirm = signal(false);
  protected readonly showPayConfirm     = signal(false);
  protected readonly showRejectDialog   = signal(false);

  @ViewChild(AttachmentListComponent) private attachmentsRef?: AttachmentListComponent;

  private readonly requestId = Number(this.route.snapshot.paramMap.get('id'));

  // -------------------------------------------------------------------------
  // Derived view-state — keeps the template free of `if`/`else if` chains.
  // -------------------------------------------------------------------------

  protected readonly isOwner = computed(() => {
    const me = this.auth.currentUser()?.id;
    const owner = this.detail()?.requestedById;
    return me !== undefined && owner !== undefined && me === owner;
  });

  protected readonly canEditDraft = computed(() =>
    this.detail()?.status === RequestStatus.Draft && this.isOwner());

  protected readonly canSubmitDraft = computed(() =>
    this.detail()?.status === RequestStatus.Draft && this.isOwner());

  protected readonly canApproveOrReject = computed(() => {
    const d = this.detail();
    if (!d || !isPending(d.status))                       return false;
    if (!this.auth.has(Permissions.RequestApprove))       return false;

    // Only the approver assigned to the *next* pending step may act on it.
    const me = this.auth.currentUser()?.id;
    const nextStep = d.steps.find(s => !s.isCompleted);
    return nextStep !== undefined && nextStep.approverId === me;
  });

  protected readonly canPay = computed(() =>
    this.detail()?.status === RequestStatus.Approved
    && this.auth.has(Permissions.FinanceProcess));

  protected readonly canUploadAttachment = computed(() => {
    const status = this.detail()?.status;
    // Owner can attach while still in Draft; approvers cannot attach.
    return status === RequestStatus.Draft && this.isOwner();
  });

  constructor() {
    this.load();
  }

  // -------------------------------------------------------------------------
  // Data
  // -------------------------------------------------------------------------

  private load(): void {
    this.isLoading.set(true);
    this.api.getById(this.requestId).subscribe({
      next:  d  => { this.detail.set(d);     this.isLoading.set(false); },
      error: () => { this.isLoading.set(false); this.router.navigate(['/requests']); }
    });
  }

  // -------------------------------------------------------------------------
  // Workflow actions — each follows the same shape:
  //   set working → call API → on success: refresh + toast + close dialog
  //   on error: just unset working (interceptor toasts the message)
  // -------------------------------------------------------------------------

  protected confirmSubmit(): void {
    this.showSubmitConfirm.set(false);
    this.runAction(this.api.submit(this.requestId), 'Request submitted');
  }

  protected confirmApprove(): void {
    this.showApproveConfirm.set(false);
    this.runAction(this.api.approve(this.requestId, null), 'Request approved');
  }

  protected confirmReject(reason: string): void {
    this.showRejectDialog.set(false);
    this.runAction(this.api.reject(this.requestId, reason), 'Request rejected');
  }

  protected confirmPay(): void {
    this.showPayConfirm.set(false);
    this.runAction(this.api.pay(this.requestId), 'Payment recorded');
  }

  protected onAttachmentChosen(file: File): void {
    this.api.uploadAttachment(this.requestId, file).subscribe({
      next: () => {
        this.notify.success('File uploaded');
        this.attachmentsRef?.reset();
        this.load();
      },
      error: () => this.attachmentsRef?.reset()
    });
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  private runAction(action$: { subscribe: (o: { next: () => void; error: () => void }) => unknown }, message: string): void {
    this.isWorking.set(true);
    action$.subscribe({
      next: () => {
        this.notify.success(message);
        this.isWorking.set(false);
        this.load();
      },
      error: () => this.isWorking.set(false)
    });
  }
}
