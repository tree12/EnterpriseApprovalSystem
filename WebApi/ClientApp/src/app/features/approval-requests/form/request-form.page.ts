import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ApprovalRequestDetail } from '@core/models/approval-request.models';
import { ApprovalLimits } from '@core/models/approval-limits';
import { ALL_REQUEST_TYPES, RequestType } from '@core/models/request-type.enum';
import { RequestStatus } from '@core/models/request-status.enum';
import { NotificationService } from '@core/notification/notification.service';
import { LoadingSpinnerComponent } from '@shared/components/loading-spinner/loading-spinner.component';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { RequestTypeLabelPipe } from '@shared/pipes/request-type-label.pipe';

import { ApprovalRequestsApi } from '../approval-requests.api';

// ---------------------------------------------------------------------------
// RequestFormPage — single form that handles BOTH "create new draft" and
// "edit existing draft". Mode is decided by the route param:
//
//   /requests/new        → create mode
//   /requests/:id/edit   → edit mode (only allowed while status=Draft)
//
// Keeping the two flows in one component avoids duplicating field
// definitions, validators, and the Tailwind layout.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-request-form-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule, RouterLink, DecimalPipe,
    PageHeaderComponent, LoadingSpinnerComponent,
    RequestTypeLabelPipe
  ],
  templateUrl: './request-form.page.html'
})
export class RequestFormPage {
  private readonly fb     = inject(FormBuilder);
  private readonly api    = inject(ApprovalRequestsApi);
  private readonly route  = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly typeOptions = ALL_REQUEST_TYPES;
  protected readonly limits      = ApprovalLimits;

  protected readonly editingId   = signal<number | null>(null);
  protected readonly isLoading   = signal(false);
  protected readonly isSubmitting = signal(false);

  protected readonly isEditMode = computed(() => this.editingId() !== null);
  protected readonly pageTitle  = computed(() => this.isEditMode() ? 'Edit Draft' : 'New Request');

  protected readonly form = this.fb.nonNullable.group({
    type:          [RequestType.ExpenseClaim as RequestType, [Validators.required]],
    title:         ['', [Validators.required, Validators.maxLength(200)]],
    justification: ['', [Validators.required, Validators.maxLength(2000)]],
    amount:        [0,  [
      Validators.required,
      Validators.min(ApprovalLimits.MinAmount + 0.01),
      Validators.max(ApprovalLimits.MaxAmount)
    ]]
  });

  // Tier hint — purely informational; helps the user understand who will
  // approve their request before they submit it.
  protected readonly tierHint = computed(() => describeTier(this.form.controls.amount.value));

  constructor() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      this.editingId.set(id);
      this.loadDraft(id);
    }
  }

  // -------------------------------------------------------------------------
  // Submit
  // -------------------------------------------------------------------------

  protected save(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const value = this.form.getRawValue();

    const id = this.editingId();
    if (id === null) {
      this.api.createDraft(value).subscribe({
        next: newId => this.onSaveSuccess(newId, 'Draft created'),
        error: ()   => this.isSubmitting.set(false)
      });
    } else {
      this.api.updateDraft({ id, ...value }).subscribe({
        next: () => this.onSaveSuccess(id, 'Draft saved'),
        error: () => this.isSubmitting.set(false)
      });
    }
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  private loadDraft(id: number): void {
    this.isLoading.set(true);
    this.api.getById(id).subscribe({
      next: detail => {
        if (detail.status !== RequestStatus.Draft) {
          this.notify.warning('This request has already been submitted and cannot be edited.');
          this.router.navigate(['/requests', id]);
          return;
        }
        this.applyDraftToForm(detail);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.router.navigate(['/requests']);
      }
    });
  }

  private applyDraftToForm(detail: ApprovalRequestDetail): void {
    this.form.patchValue({
      type:          detail.type,
      title:         detail.title,
      justification: detail.justification,
      amount:        detail.amount
    });
  }

  private onSaveSuccess(id: number, message: string): void {
    this.notify.success(message);
    this.isSubmitting.set(false);
    this.router.navigate(['/requests', id]);
  }
}

// ---------------------------------------------------------------------------
// Local helper — explains which approval tier the entered amount falls into.
// Pure function (no Angular awareness) → easy to unit test.
// ---------------------------------------------------------------------------
function describeTier(amount: number): string {
  if (amount <= 0)                                  return '— Enter an amount above —';
  if (amount <= ApprovalLimits.ManagerOnlyLimit)    return `Line Manager only (amount ≤ ${formatBaht(ApprovalLimits.ManagerOnlyLimit)})`;
  if (amount <= ApprovalLimits.DepartmentHeadLimit) return `Line Manager → Department Head (amount ${formatBaht(ApprovalLimits.ManagerOnlyLimit)} – ${formatBaht(ApprovalLimits.DepartmentHeadLimit)})`;
  if (amount <= ApprovalLimits.MaxAmount)           return `Line Manager → Department Head → Executive / CFO (amount > ${formatBaht(ApprovalLimits.DepartmentHeadLimit)})`;
  return `Exceeds the maximum allowed (${formatBaht(ApprovalLimits.MaxAmount)})`;
}

function formatBaht(n: number): string {
  return new Intl.NumberFormat('en-US').format(n);
}
