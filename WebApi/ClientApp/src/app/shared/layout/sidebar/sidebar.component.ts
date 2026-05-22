import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '@core/auth/auth.service';
import { NAV_ITEMS, NavItem } from '../navigation.config';
import { SidebarStateService } from '../sidebar-state.service';

// ---------------------------------------------------------------------------
// <app-sidebar> — left-hand navigation for the authenticated shell.
//
// Filters NAV_ITEMS at render time so only items the current user is
// permitted to see are shown.
//
// Responsive behaviour:
//   * Mobile (<md):  `fixed` overlay sliding in from the left, controlled by
//                    SidebarStateService.isOpen(). A dim backdrop closes it
//                    on tap, and any nav-link click also closes it so the
//                    user can actually see the page they navigated to.
//   * Desktop (md+): `md:static` puts it back into the normal flex layout
//                    and `md:translate-x-0` forces it always visible.
//
// The state signal is irrelevant on desktop — Tailwind's `md:` prefix wins.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <!-- Backdrop: only renders when sidebar is open, and only visible on mobile. -->
    @if (sidebarState.isOpen()) {
      <div
        class="fixed inset-0 bg-slate-900/50 z-30 md:hidden"
        aria-hidden="true"
        (click)="sidebarState.close()"
      ></div>
    }

    <aside
      class="fixed md:static inset-y-0 left-0 z-40
             w-64 h-screen flex flex-col flex-shrink-0
             bg-slate-900 text-slate-100
             transform transition-transform duration-200 ease-in-out
             md:translate-x-0"
      [class.translate-x-0]="sidebarState.isOpen()"
      [class.-translate-x-full]="!sidebarState.isOpen()"
    >
      <div class="px-6 py-5 border-b border-slate-800 flex items-start justify-between gap-2">
        <div>
          <div class="text-xl font-bold tracking-wide">ERAWFlow</div>
          <div class="text-xs text-slate-400 mt-0.5">Approval Workflow Engine</div>
        </div>

        <!-- Close button — mobile only, redundant with backdrop tap for accessibility. -->
        <button
          type="button"
          class="md:hidden text-slate-400 hover:text-white text-xl leading-none p-1"
          aria-label="Close menu"
          (click)="sidebarState.close()"
        >✕</button>
      </div>

      <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        @for (item of visibleItems(); track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-brand-700 text-white"
            [routerLinkActiveOptions]="{ exact: false }"
            class="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition"
            (click)="sidebarState.close()"
          >
            <span class="text-lg w-5 text-center">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </a>
        }
      </nav>

      <div class="px-6 py-4 border-t border-slate-800 text-xs text-slate-500">
        v1.0 · © 2026 ERAWFlow
      </div>
    </aside>
  `
})
export class SidebarComponent {
  private readonly auth = inject(AuthService);

  protected readonly sidebarState = inject(SidebarStateService);

  protected readonly visibleItems = computed<readonly NavItem[]>(() =>
    NAV_ITEMS.filter(item => !item.requires || this.auth.hasAny(...item.requires))
  );
}
