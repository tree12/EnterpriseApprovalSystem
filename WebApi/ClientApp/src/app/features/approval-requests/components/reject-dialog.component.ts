import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

// Modal that forces the rejecter to type a reason (≥5 chars).

const MIN_REASON_LENGTH = 5;
const MAX_REASON_LENGTH = 500;

@Component({
  selector: 'app-reject-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './reject-dialog.component.html'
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
