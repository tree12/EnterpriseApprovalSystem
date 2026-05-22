import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AuthService } from '@core/auth/auth.service';
import { SidebarStateService } from '../sidebar-state.service';

// ---------------------------------------------------------------------------
// <app-topbar> — header strip showing the current user and a sign-out button.
//
// Reads the current user directly from AuthService (it's a signal, so the
// template stays reactive without explicit subscriptions).
//
// On mobile (<md breakpoint) the topbar also hosts a hamburger button that
// toggles the sidebar via SidebarStateService. The button is hidden on
// desktop because the sidebar is permanently visible there.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-topbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <!-- Hamburger — visible only on mobile -->
        <button
          type="button"
          class="md:hidden text-2xl leading-none text-slate-700 hover:text-slate-900 p-1"
          aria-label="Open menu"
          (click)="sidebarState.toggle()"
        >☰</button>

        <div class="text-sm text-slate-500 hidden sm:block truncate">
          Enterprise Resource &amp; Approval Workflow
        </div>
      </div>

      @if (auth.currentUser(); as user) {
        <div class="flex items-center gap-3 sm:gap-4">
          <div class="text-right hidden md:block">
            <div class="text-sm font-medium text-slate-800">{{ user.fullName }}</div>
            <div class="text-xs text-slate-500">{{ user.departmentName }} · {{ user.roles.join(', ') }}</div>
          </div>

          <div
            class="h-9 w-9 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-semibold flex-shrink-0"
            [title]="user.email"
          >
            {{ initials(user.fullName) }}
          </div>

          <button type="button" class="btn-ghost" (click)="auth.logout()">
            <span class="hidden sm:inline">Sign out</span>
            <span class="sm:hidden">⎋</span>
          </button>
        </div>
      }
    </header>
  `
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
