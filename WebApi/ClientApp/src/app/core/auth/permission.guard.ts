import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { PermissionKey } from '../models/permissions';
import { AuthService } from './auth.service';

// Guard requiring the user holds AT LEAST ONE of the listed permissions.
// Failure → redirect to /requests (the permission-free landing page).
//
// Usage: { canActivate: [authGuard, requirePermission(Permissions.AuditView)] }

export function requirePermission(...permissions: PermissionKey[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.hasAny(...permissions)) return true;

    // NEVER redirect to '/' — '/' redirects into the protected tree and
    // would loop on guard failure.
    return router.createUrlTree(['/requests']);
  };
}
