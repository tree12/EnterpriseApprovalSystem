import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from './auth.service';

// Attaches `Authorization: Bearer <token>` when a token exists.

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).accessToken();
  if (!token) return next(req);

  const authorised = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });
  return next(authorised);
};
