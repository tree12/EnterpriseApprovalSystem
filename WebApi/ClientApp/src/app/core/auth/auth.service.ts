import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, switchMap, tap, throwError } from 'rxjs';

import { ApiClientService } from '../http/api-client.service';
import { CurrentUser, LoginCommand, LoginResponse } from '../models/auth.models';
import { PermissionKey } from '../models/permissions';
import { TokenStorageService } from './token-storage.service';

// ---------------------------------------------------------------------------
// AuthService — single source of truth for "who is logged in right now".
//
// Exposes three reactive signals so any component/guard can simply ask:
//   * `isAuthenticated()` — for route guards.
//   * `currentUser()`     — for greetings / avatars / dashboards.
//   * `has(permission)`   — for menu visibility and button enablement.
//
// Auth flow:
//   1. `login(...)` calls POST /api/auth/login → stores JWT.
//   2. `loadCurrentUser()` calls GET  /api/auth/me → hydrates the user signal.
//   3. App startup calls `restoreFromStorage()` to re-hydrate on page reload.
//   4. `logout()` clears state and navigates to /login.
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiClientService);
  private readonly tokens = inject(TokenStorageService);
  private readonly router = inject(Router);

  // Signals — anything that needs to react to auth state listens here.
  private readonly _currentUser = signal<CurrentUser | null>(null);
  private readonly _accessToken = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isAuthenticated = computed(() => this._accessToken() !== null);

  // -------------------------------------------------------------------------
  // Bootstrap — call from APP_INITIALIZER to rehydrate after a page reload.
  // -------------------------------------------------------------------------

  restoreFromStorage(): Observable<CurrentUser> | null {
    const token = this.tokens.read();
    if (!token) return null;

    this._accessToken.set(token);
    return this.loadCurrentUser();
  }

  // -------------------------------------------------------------------------
  // Public auth actions
  // -------------------------------------------------------------------------

  // Chains POST /auth/login → GET /auth/me so the observable only emits AFTER
  // both the JWT and the current-user profile are in memory. Without this,
  // callers (e.g. the login page) would navigate to a protected route while
  // `currentUser()` is still null, which fails permission guards and bounces
  // the user back to /login.
  login(credentials: LoginCommand): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('auth/login', credentials).pipe(
      tap(response => {
        this.tokens.write(response.accessToken);
        this._accessToken.set(response.accessToken);
      }),
      switchMap(response =>
        this.loadCurrentUser().pipe(
          map(() => response),
          // If /me fails after a successful /login, undo the half-authenticated
          // state so we do not leave a dangling token behind.
          catchError(err => {
            this.logout(false);
            return throwError(() => err);
          })
        )
      )
    );
  }

  loadCurrentUser(): Observable<CurrentUser> {
    return this.api.get<CurrentUser>('auth/me').pipe(
      tap(user => this._currentUser.set(user))
    );
  }

  logout(redirectToLogin = true): void {
    this.tokens.clear();
    this._accessToken.set(null);
    this._currentUser.set(null);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  // -------------------------------------------------------------------------
  // Permission helpers — used by guards and the [hasPermission] directive.
  // -------------------------------------------------------------------------

  has(permission: PermissionKey): boolean {
    return this._currentUser()?.permissions.includes(permission) ?? false;
  }

  hasAny(...permissions: PermissionKey[]): boolean {
    return permissions.some(p => this.has(p));
  }
}
