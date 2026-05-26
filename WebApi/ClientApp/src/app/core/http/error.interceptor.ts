import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../notification/notification.service';
import { ProblemDetails } from '../models/problem-details.model';

// Default UX for HTTP failures: 401 → logout, 403/4xx → toast detail,
// 5xx → generic toast. Errors are re-thrown so callers can still react.

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notify = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      handleError(error, { auth, router, notify });
      return throwError(() => error);
    })
  );
};

interface Deps {
  auth: AuthService;
  router: Router;
  notify: NotificationService;
}

function handleError(error: HttpErrorResponse, deps: Deps): void {
  const problem: ProblemDetails | undefined =
    typeof error.error === 'object' && error.error !== null ? error.error as ProblemDetails : undefined;

  switch (error.status) {
    case 0:
      deps.notify.error('Cannot reach the server. Please check your connection.');
      return;

    case 401:
      // Avoid double-toasting the login page itself (e.g. wrong password).
      if (!deps.router.url.startsWith('/login')) {
        deps.notify.warning('Your session has expired. Please log in again.');
      }
      deps.auth.logout();
      return;

    case 403:
      deps.notify.error(problem?.detail ?? 'You do not have permission to perform this action.');
      return;

    case 400:
    case 404:
    case 409:
      deps.notify.error(problem?.detail ?? problem?.title ?? `Request failed (${error.status}).`);
      return;

    default:
      deps.notify.error('An unexpected error occurred. Please try again.');
  }
}
