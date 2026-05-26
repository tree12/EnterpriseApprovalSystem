import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { NotificationHostComponent } from '@shared/notification/notification-host.component';

// Bootstrap shell — just <router-outlet> and the global toast host.
// Actual layout chrome lives in ShellComponent (authenticated routes only).

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, NotificationHostComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {}
