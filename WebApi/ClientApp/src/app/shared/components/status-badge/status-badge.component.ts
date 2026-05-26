import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { RequestStatus } from '@core/models/request-status.enum';
import { RequestStatusLabelPipe } from '../../pipes/request-status-label.pipe';

// Colour-coded pill for RequestStatus.

const STYLE_MAP: Readonly<Record<RequestStatus, string>> = {
  [RequestStatus.Draft]:            'bg-slate-100  text-slate-700',
  [RequestStatus.PendingManager]:   'bg-amber-100   text-amber-800',
  [RequestStatus.PendingHead]:      'bg-amber-100   text-amber-800',
  [RequestStatus.PendingExecutive]: 'bg-amber-100   text-amber-800',
  [RequestStatus.Approved]:         'bg-emerald-100 text-emerald-800',
  [RequestStatus.Rejected]:         'bg-red-100     text-red-800',
  [RequestStatus.Paid]:             'bg-indigo-100  text-indigo-800'
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RequestStatusLabelPipe],
  templateUrl: './status-badge.component.html'
})
export class StatusBadgeComponent {
  readonly status = input.required<RequestStatus>();

  readonly badgeClasses = computed(() => STYLE_MAP[this.status()] ?? 'bg-slate-100 text-slate-700');
}
