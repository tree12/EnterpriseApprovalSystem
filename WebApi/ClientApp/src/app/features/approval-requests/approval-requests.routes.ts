import { Routes } from '@angular/router';

import { requirePermission } from '@core/auth/permission.guard';
import { RequestScope } from '@core/models/approval-request.models';
import { Permissions } from '@core/models/permissions';

// ---------------------------------------------------------------------------
// Approval Requests sub-routes.
//
// Order matters in Angular routing — list this AFTER `new` and `inbox`
// so '/requests/new' is not swallowed by '/requests/:id'.
//
// Each list route reuses the same component, but passes a different
// `data.scope` so the component knows which view to render.
// ---------------------------------------------------------------------------

export const APPROVAL_REQUESTS_ROUTES: Routes = [
  // ─── Static list endpoints ─────────────────────────────────────────
  {
    path: '',
    pathMatch: 'full',
    data: { scope: RequestScope.Mine },
    loadComponent: () =>
      import('./list/request-list.page').then(m => m.RequestListPage)
  },
  {
    path: 'inbox',
    canActivate: [requirePermission(Permissions.RequestApprove)],
    data: { scope: RequestScope.PendingMyApproval },
    loadComponent: () =>
      import('./list/request-list.page').then(m => m.RequestListPage)
  },
  {
    path: 'all',
    canActivate: [requirePermission(Permissions.RequestApprove, Permissions.FinanceProcess)],
    data: { scope: RequestScope.All },
    loadComponent: () =>
      import('./list/request-list.page').then(m => m.RequestListPage)
  },

  // ─── Create / edit form ────────────────────────────────────────────
  {
    path: 'new',
    canActivate: [requirePermission(Permissions.RequestCreate)],
    loadComponent: () =>
      import('./form/request-form.page').then(m => m.RequestFormPage)
  },
  {
    path: ':id/edit',
    canActivate: [requirePermission(Permissions.RequestCreate)],
    loadComponent: () =>
      import('./form/request-form.page').then(m => m.RequestFormPage)
  },

  // ─── Detail (must come AFTER `new` / `inbox` / `all` / `:id/edit`) ─
  {
    path: ':id',
    loadComponent: () =>
      import('./detail/request-detail.page').then(m => m.RequestDetailPage)
  }
];
