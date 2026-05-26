import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Screen heading. Right-hand <ng-content> slot for action buttons.

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-header.component.html'
})
export class PageHeaderComponent {
  readonly title    = input.required<string>();
  readonly subtitle = input<string>('');
}
