import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { PermissionKey } from '../models/permissions';
import { AuthService } from './auth.service';

// ---------------------------------------------------------------------------
// requirePermission — factory that returns a guard checking the user has
// AT LEAST ONE of the supplied permission keys.
//
// Usage in route config:
//   { path: 'audit',
//     canActivate: [authGuard, requirePermission(Permissions.AuditView)],
//     ...
//   }
// ---------------------------------------------------------------------------

export function requirePermission(...permissions: PermissionKey[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (auth.hasAny(...permissions)) return true;

    // The user is logged in but lacks the right. Send them to /requests, which is permission-free and acts as the universal home page.
    return router.createUrlTree(['/requests']);
  };
}
