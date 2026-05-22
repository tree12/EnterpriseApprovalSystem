import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NotificationHostComponent } from '@shared/notification/notification-host.component';

// ---------------------------------------------------------------------------
// AppComponent — the bootstrap-level container.
//
// Holds nothing but the global <router-outlet> and the notification host.
// All actual layout chrome (sidebar / topbar) lives in `ShellComponent`,
// which is only mounted for authenticated routes.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, NotificationHostComponent],
  template: `
    <router-outlet />
    <app-notification-host />
  `
})
export class AppComponent {}
