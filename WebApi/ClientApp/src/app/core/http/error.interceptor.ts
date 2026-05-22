import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../auth/auth.service';
import { NotificationService } from '../notification/notification.service';
import { ProblemDetails } from '../models/problem-details.model';

// ---------------------------------------------------------------------------
// errorInterceptor — turns HTTP failures into something the UI can act on:
//
//   * 401 → log the user out and bounce to /login (token expired or invalid).
//   * 403 → toast "no permission" (the request was authenticated but blocked).
//   * 4xx → toast the server-provided `detail` (validation, business rules).
//   * 5xx → toast a generic "unexpected error" (server already logged it).
//
// Errors are still re-thrown so feature code can attach its own behaviour
// (e.g. mark a form as invalid). The interceptor only handles UX defaults.
// ---------------------------------------------------------------------------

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
