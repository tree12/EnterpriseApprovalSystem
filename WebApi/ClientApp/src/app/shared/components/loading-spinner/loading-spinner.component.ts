import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Tailwind spinner with optional label.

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
  templateUrl: './loading-spinner.component.html'
})
export class LoadingSpinnerComponent {
  readonly size  = input<Size>('md');
  readonly label = input<string>('');

  protected sizeClass(): string {
    return SIZE_CLASSES[this.size()];
  }
}
