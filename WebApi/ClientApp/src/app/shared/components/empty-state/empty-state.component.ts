import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-empty-state> — friendly placeholder when a table or list is empty.
// Slot in extra controls (e.g. a "Create" button) via <ng-content>.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center py-16 px-6">
      <div class="mx-auto h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-2xl">
        {{ icon() }}
      </div>
      <h3 class="mt-4 text-sm font-semibold text-slate-900">{{ title() }}</h3>
      @if (message()) {
        <p class="mt-1 text-sm text-slate-500">{{ message() }}</p>
      }
      <div class="mt-6">
        <ng-content />
      </div>
    </div>
  `
})
export class EmptyStateComponent {
  readonly title   = input.required<string>();
  readonly message = input<string>('');
  readonly icon    = input<string>('📭');
}
