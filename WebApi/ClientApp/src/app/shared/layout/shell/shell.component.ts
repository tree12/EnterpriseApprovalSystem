import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarComponent } from '../sidebar/sidebar.component';
import { TopbarComponent } from '../topbar/topbar.component';

// Authenticated layout: sidebar + topbar + <router-outlet>.
// Used as the parent route for every protected page.
/**
 viewport = 100vh
┌────────────────────────────────────────┐
│ <div h-screen flex>                    │ ← shell: ตายตัว 100vh
│ ┌──────┬─────────────────────────────┐ │
│ │      │ <app-topbar/>               │ │
│ │ side │─────────────────────────────│ │
│ │ bar  │ <main flex-1                │ │
│ │      │       overflow-y-auto>      │ │
│ │ h-   │  ▲ content scroll ภายใน    │ │
│ │ screen│  │ ที่นี่ ไม่ใช่ window    │ │
│ │      │  ▼                          │ │
│ └──────┴─────────────────────────────┘ │
└────────────────────────────────────────┘
 **/

@Component({
  selector: 'app-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent],
  templateUrl: './shell.component.html'
})
export class ShellComponent {}
