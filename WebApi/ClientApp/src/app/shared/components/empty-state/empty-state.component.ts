import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Placeholder for empty tables/lists. Use <ng-content> for a call-to-action.

@Component({
  selector: 'app-empty-state',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html'
})
export class EmptyStateComponent {
  readonly title   = input.required<string>();
  readonly message = input<string>('');
  readonly icon    = input<string>('📭');
}
