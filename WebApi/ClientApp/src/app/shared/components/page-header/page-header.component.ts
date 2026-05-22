import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-page-header [title]="..." [subtitle]="..."> — consistent screen
// heading with an optional right-hand slot for action buttons.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">{{ title() }}</h1>
        @if (subtitle()) {
          <p class="mt-1 text-sm text-slate-500">{{ subtitle() }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <ng-content />
      </div>
    </header>
  `
})
export class PageHeaderComponent {
  readonly title    = input.required<string>();
  readonly subtitle = input<string>('');
}
