import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { NAV_ITEMS, NavItem } from '../navigation.config';
import { SidebarStateService } from '../sidebar-state.service';

// Left-hand navigation. Filters NAV_ITEMS by the current user's permissions.
// Mobile (<md): slide-in overlay driven by SidebarStateService.
// Desktop (md+): always visible (`md:translate-x-0`).

@Component({
  selector: 'app-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html'
})
export class SidebarComponent {
  private readonly auth = inject(AuthService);

  protected readonly sidebarState = inject(SidebarStateService);

  protected readonly visibleItems = computed<readonly NavItem[]>(() =>
    NAV_ITEMS.filter(item => !item.requires || this.auth.hasAny(...item.requires))
  );
}
