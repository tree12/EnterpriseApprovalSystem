import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AuthService } from '@core/auth/auth.service';
import { SidebarStateService } from '../sidebar-state.service';

// Header strip with current user + sign-out button.
// On mobile the hamburger (☰) toggles the sidebar via SidebarStateService.

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './topbar.component.html'
})
export class TopbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly sidebarState = inject(SidebarStateService);

  protected initials(fullName: string): string {
    const parts = fullName.trim().split(/\s+/);
    const first = parts[0]?.[0] ?? '?';
    const second = parts[1]?.[0] ?? '';
    return (first + second).toUpperCase();
  }
}
