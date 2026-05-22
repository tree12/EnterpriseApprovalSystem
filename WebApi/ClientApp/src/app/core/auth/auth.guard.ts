import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from './auth.service';

// ---------------------------------------------------------------------------
// authGuard — protects routes that require an authenticated session.
// Unauthenticated users are bounced to /login, with `returnUrl` preserved so
// they land back where they wanted after signing in.
// ---------------------------------------------------------------------------

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) return true;

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
