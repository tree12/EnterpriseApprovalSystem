import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { RequestStatus } from '@core/models/request-status.enum';
import { RequestStatusLabelPipe } from '../../pipes/request-status-label.pipe';

// ---------------------------------------------------------------------------
// <app-status-badge [status]="..."> — colour-coded pill for RequestStatus.
//
// Self-contained: imports its own label pipe and exposes only `status` as
// input. Colours come from `tailwind.config.js` so the design system stays
// in one place.
// ---------------------------------------------------------------------------

interface BadgeStyle {
  readonly classes: string;
}

const STYLE_MAP: Readonly<Record<RequestStatus, BadgeStyle>> = {
  [RequestStatus.Draft]:            { classes: 'bg-slate-100  text-slate-700'   },
  [RequestStatus.PendingManager]:   { classes: 'bg-amber-100   text-amber-800'  },
  [RequestStatus.PendingHead]:      { classes: 'bg-amber-100   text-amber-800'  },
  [RequestStatus.PendingExecutive]: { classes: 'bg-amber-100   text-amber-800'  },
  [RequestStatus.Approved]:         { classes: 'bg-emerald-100 text-emerald-800'},
  [RequestStatus.Rejected]:         { classes: 'bg-red-100     text-red-800'    },
  [RequestStatus.Paid]:             { classes: 'bg-indigo-100  text-indigo-800' }
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RequestStatusLabelPipe],
  template: `
    <span class="badge" [class]="badgeClasses()">
      {{ status() | requestStatusLabel }}
    </span>
  `
})
export class StatusBadgeComponent {
  readonly status = input.required<RequestStatus>();

  readonly badgeClasses = computed(() => STYLE_MAP[this.status()]?.classes ?? 'bg-slate-100 text-slate-700');
}
