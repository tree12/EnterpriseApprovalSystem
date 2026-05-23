import { Injectable } from '@angular/core';

// ---------------------------------------------------------------------------
// TokenStorageService — wraps 'localStorage' so the rest of the app does
// not have to deal with stringified JSON or storage keys.
//
// Isolating this also makes it easy to swap to sessionStorage / cookies / an
// in-memory map for tests without touching auth logic.
// ---------------------------------------------------------------------------

const ACCESS_TOKEN_KEY = 'erawflow.accessToken';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  read(): string | null {
    try {
      return localStorage.getItem(ACCESS_TOKEN_KEY);
    } catch {
      // localStorage can throw in privacy mode — treat as "no token".
      return null;
    }
  }

  write(token: string): void {
    try {
      localStorage.setItem(ACCESS_TOKEN_KEY, token);
    } catch {
      // Ignore — the app still works for the current tab via memory state.
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    } catch {
      // Same rationale as above.
    }
  }
}
