import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// KPI tile (label + value + caption + icon). Pure presentation.

@Component({
  selector: 'app-metric-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './metric-card.component.html'
})
export class MetricCardComponent {
  readonly label   = input.required<string>();
  readonly value   = input.required<string>();
  readonly caption = input<string>('');
  readonly icon    = input<string>('📈');
}
