import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from './auth.service';

// ---------------------------------------------------------------------------
// jwtInterceptor — attaches `Authorization: Bearer <token>` to every outgoing
// request when the user is authenticated. Login requests skip this naturally
// because no token exists yet.
// ---------------------------------------------------------------------------

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).accessToken();
  if (!token) return next(req);

  const authorised = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
  return next(authorised);
};
