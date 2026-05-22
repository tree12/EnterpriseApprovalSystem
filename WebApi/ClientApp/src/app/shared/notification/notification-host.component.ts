import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { NotificationService, Toast } from '@core/notification/notification.service';

// ---------------------------------------------------------------------------
// <app-notification-host> — renders toasts pushed via NotificationService.
// Mount once at the application root.
// ---------------------------------------------------------------------------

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
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      @for (toast of notifications.toasts(); track toast.id) {
        <div
          class="rounded-md shadow-lg px-4 py-3 flex items-start gap-3 text-sm"
          [class]="kindClass(toast.kind)"
        >
          <span class="flex-1">{{ toast.message }}</span>
          <button
            type="button"
            class="opacity-80 hover:opacity-100"
            (click)="notifications.dismiss(toast.id)"
          >✕</button>
        </div>
      }
    </div>
  `
})
export class NotificationHostComponent {
  protected readonly notifications = inject(NotificationService);

  protected kindClass(kind: Toast['kind']): string {
    return KIND_CLASSES[kind];
  }
}
