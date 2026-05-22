import { Routes } from '@angular/router';

import { authGuard } from '@core/auth/auth.guard';
import { requirePermission } from '@core/auth/permission.guard';
import { Permissions } from '@core/models/permissions';

// ---------------------------------------------------------------------------
// Top-level routes.
//
// Anything visible to authenticated users lives under the shell (which
// supplies the sidebar + topbar chrome). Lazy-load each feature so the
// initial bundle stays small.
//
// Route order matters — `**` (wildcard) must remain LAST.
// ---------------------------------------------------------------------------

export const APP_ROUTES: Routes = [

  // ─── Public ─────────────────────────────────────────────────
  {
    path: 'login',
    loadComponent: () =>
      import('@features/auth/login.page').then(m => m.LoginPage)
  },

  // ─── Authenticated shell ───────────────────────────────────
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('@shared/layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      // The landing page must be reachable by EVERY authenticated user
      // regardless of role — /dashboard requires DashboardView which not
      // every role holds (e.g. plain Employees). /requests (Mine scope) has
      // no permission requirement, so it's the safe default.
      { path: '', pathMatch: 'full', redirectTo: 'requests' },

      {
        path: 'dashboard',
        canActivate: [requirePermission(Permissions.DashboardView)],
        loadComponent: () =>
          import('@features/dashboard/dashboard.page').then(m => m.DashboardPage)
      },

      {
        path: 'requests',
        loadChildren: () =>
          import('@features/approval-requests/approval-requests.routes')
            .then(m => m.APPROVAL_REQUESTS_ROUTES)
      },

      {
        path: 'audit',
        canActivate: [requirePermission(Permissions.AuditView)],
        loadComponent: () =>
          import('@features/audit-logs/audit-logs.page').then(m => m.AuditLogsPage)
      }
    ]
  },

  // ─── Fallback ──────────────────────────────────────────────
  { path: '**', redirectTo: '' }
];
