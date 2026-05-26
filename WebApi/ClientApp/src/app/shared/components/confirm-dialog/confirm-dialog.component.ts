import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

// Generic confirmation modal. Parent controls visibility via [open].

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-dialog.component.html'
})
export class ConfirmDialogComponent {
  readonly open        = input.required<boolean>();
  readonly title       = input.required<string>();
  readonly message     = input.required<string>();
  readonly confirmText = input<string>('Confirm');
  readonly cancelText  = input<string>('Cancel');
  readonly confirmKind = input<'primary' | 'danger'>('primary');

  readonly confirm = output<void>();
  readonly cancel  = output<void>();
}
