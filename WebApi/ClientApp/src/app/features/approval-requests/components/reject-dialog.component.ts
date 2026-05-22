import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

// ---------------------------------------------------------------------------
// <app-reject-dialog> — modal that forces the rejecter to type a reason.
// Backend enforces this too, but blocking the submit button keeps UX tight.
// ---------------------------------------------------------------------------

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

@Component({
  selector: 'app-reject-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center px-4">
        <div class="absolute inset-0 bg-slate-900/50" (click)="cancel.emit()"></div>

        <div class="card-padded relative max-w-md w-full">
          <h2 class="text-lg font-semibold text-slate-900">Reject Request</h2>
          <p class="mt-1 text-sm text-slate-600">
            Please provide a reason for rejection (the requester will see this).
          </p>

          <textarea
            class="input mt-4 min-h-[120px]"
            [maxlength]="maxLength"
            [(ngModel)]="reasonText"
            placeholder="e.g. supporting documents missing / amount exceeds approved budget"
          ></textarea>
          <div class="mt-1 text-xs text-slate-400 text-right">
            {{ reasonText().length }} / {{ maxLength }}
          </div>

          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn-secondary" (click)="cancel.emit()">Cancel</button>
            <button
              type="button"
              class="btn-danger"
              [disabled]="!isValid()"
              (click)="onConfirm()"
            >Confirm Rejection</button>
          </div>
        </div>
      </div>
    }
  `
})
export class RejectDialogComponent {
  readonly open = input.required<boolean>();

  readonly confirm = output<string>();
  readonly cancel  = output<void>();

  protected readonly reasonText = signal('');
  protected readonly maxLength = MAX_REASON_LENGTH;

  protected readonly isValid = computed(() => this.reasonText().trim().length >= MIN_REASON_LENGTH);

  protected onConfirm(): void {
    const reason = this.reasonText().trim();
    if (reason.length < MIN_REASON_LENGTH) return;
    this.confirm.emit(reason);
    this.reasonText.set('');
  }
}
