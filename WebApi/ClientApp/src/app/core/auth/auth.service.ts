import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, map, switchMap, tap, throwError } from 'rxjs';

import { environment } from '@env/environment';
import { CurrentUser, LoginCommand, LoginResponse } from '../models/auth.models';
import { PermissionKey } from '../models/permissions';

// Single source of truth for the current user + JWT.
// login() chains /auth/login → /auth/me so callers can navigate immediately.

const ACCESS_TOKEN_KEY = 'erawflow.accessToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _currentUser = signal<CurrentUser | null>(null);
  private readonly _accessToken = signal<string | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isAuthenticated = computed(() => this._accessToken() !== null);

  // Called from APP_INITIALIZER to rehydrate after a page reload.
  restoreFromStorage(): Observable<CurrentUser> | null {
    const token = readToken();
    if (!token) return null;

    this._accessToken.set(token);
    return this.loadCurrentUser();
  }

  login(credentials: LoginCommand): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, credentials).pipe(
      tap(response => {
        writeToken(response.accessToken);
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
    return this.http.get<CurrentUser>(`${environment.apiBaseUrl}/auth/me`).pipe(
      tap(user => this._currentUser.set(user))
    );
  }

  logout(redirectToLogin = true): void {
    clearToken();
    this._accessToken.set(null);
    this._currentUser.set(null);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  has(permission: PermissionKey): boolean {
    return this._currentUser()?.permissions.includes(permission) ?? false;
  }

  hasAny(...permissions: PermissionKey[]): boolean {
    return permissions.some(p => this.has(p));
  }
}

// Free functions so the service body reads linearly.
// We swallow exceptions because Safari private mode throws here.

function readToken(): string | null {
  try { return localStorage.getItem(ACCESS_TOKEN_KEY); }
  catch { return null; }
}

function writeToken(token: string): void {
  try { localStorage.setItem(ACCESS_TOKEN_KEY, token); }
  catch { /* private mode — token lives in memory only */ }
}

function clearToken(): void {
  try { localStorage.removeItem(ACCESS_TOKEN_KEY); }
  catch { /* same as above */ }
}
