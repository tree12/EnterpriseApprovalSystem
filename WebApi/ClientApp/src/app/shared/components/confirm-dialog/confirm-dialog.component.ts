import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-confirm-dialog> — generic confirmation modal driven by an `open`
// signal/input from the parent. Emits (confirm) / (cancel).
//
// We use plain CSS instead of pulling in @angular/material so the bundle
// stays light and the dialog is fully restylable per screen.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center px-4">
        <div class="absolute inset-0 bg-slate-900/50" (click)="cancel.emit()"></div>

        <div class="card-padded relative max-w-md w-full">
          <h2 class="text-lg font-semibold text-slate-900">{{ title() }}</h2>
          <p class="mt-2 text-sm text-slate-600">{{ message() }}</p>

          <div class="mt-6 flex justify-end gap-2">
            <button type="button" class="btn-secondary" (click)="cancel.emit()">
              {{ cancelText() }}
            </button>
            <button
              type="button"
              [class]="confirmKind() === 'danger' ? 'btn-danger' : 'btn-primary'"
              (click)="confirm.emit()"
            >{{ confirmText() }}</button>
          </div>
        </div>
      </div>
    }
  `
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
