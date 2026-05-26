import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { NotificationService, Toast } from '@core/notification/notification.service';

// Renders toasts from NotificationService. Mount once at the app root.

const KIND_CLASSES: Readonly<Record<Toast['kind'], string>> = {
  success: 'bg-emerald-600 text-white',
  error:   'bg-red-600     text-white',
  warning: 'bg-amber-500   text-white',
  info:    'bg-slate-700   text-white'
};

@Component({
  selector: 'app-notification-host',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-host.component.html'
})
export class NotificationHostComponent {
  protected readonly notifications = inject(NotificationService);

  protected kindClass(kind: Toast['kind']): string {
    return KIND_CLASSES[kind];
  }
}
