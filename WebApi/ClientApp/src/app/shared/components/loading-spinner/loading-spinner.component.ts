import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// ---------------------------------------------------------------------------
// <app-loading-spinner> — Tailwind-based spinner with an optional label.
// Use inline (size="sm") or in a card (size="md"/"lg").
// ---------------------------------------------------------------------------

type Size = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Readonly<Record<Size, string>> = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-2',
  lg: 'h-12 w-12 border-4'
};

@Component({
  selector: 'app-loading-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-3 py-6">
      <div
        class="animate-spin rounded-full border-slate-200 border-t-brand-600"
        [class]="sizeClass()"
      ></div>
      @if (label()) {
        <span class="text-sm text-slate-500">{{ label() }}</span>
      }
    </div>
  `
})
export class LoadingSpinnerComponent {
  readonly size  = input<Size>('md');
  readonly label = input<string>('');

  protected sizeClass(): string {
    return SIZE_CLASSES[this.size()];
  }
}
