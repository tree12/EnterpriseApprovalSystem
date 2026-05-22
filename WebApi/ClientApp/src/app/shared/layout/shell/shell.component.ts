import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

// ---------------------------------------------------------------------------
// <app-shell> — the chrome that surrounds every authenticated page.
// Composed of <app-sidebar>, <app-topbar>, and a <router-outlet>.
//
// Used as a parent route in `app.routes.ts`, so all child routes inherit
// the chrome without each page having to re-import the layout pieces.
// ---------------------------------------------------------------------------

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  template: `
    <div class="min-h-screen flex bg-slate-50">
      <app-sidebar />

      <div class="flex-1 flex flex-col min-w-0">
        <app-topbar />

        <main class="flex-1 p-6 overflow-y-auto">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class ShellComponent {}
