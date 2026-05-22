import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_BASE_URL } from './api-base-url.token';

// ---------------------------------------------------------------------------
// ApiClientService — a thin convenience wrapper around HttpClient.
//
// Why this exists:
//   * Every feature would otherwise repeat `${environment.apiBaseUrl}/...`.
//   * Centralising URL-building makes it trivial to swap base URLs in tests.
//   * Query-string handling (skipping null/undefined) lives in ONE place.
//
// This service intentionally does NOT know about auth, errors, or DTOs.
// Cross-cutting concerns are handled by the interceptors registered in
// `app.config.ts`. Each feature builds its own typed `*.api.ts` on top of
// this client — that keeps each feature module high-cohesion and the HTTP
// transport layer low-coupling.
// ---------------------------------------------------------------------------

export type QueryParams = Record<string, string | number | boolean | null | undefined>;

@Injectable({ providedIn: 'root' })
export class ApiClientService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  get<T>(path: string, params?: QueryParams): Observable<T> {
    return this.http.get<T>(this.url(path), { params: this.toHttpParams(params) });
  }

  post<T>(path: string, body: unknown, params?: QueryParams): Observable<T> {
    return this.http.post<T>(this.url(path), body, { params: this.toHttpParams(params) });
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<T>(this.url(path));
  }

  /** Multipart upload — the browser handles the boundary automatically. */
  upload<T>(path: string, file: File, fieldName = 'file'): Observable<T> {
    const form = new FormData();
    form.append(fieldName, file, file.name);
    return this.http.post<T>(this.url(path), form);
  }

  // -------------------------------------------------------------------------
  // Private helpers
  // -------------------------------------------------------------------------

  private url(path: string): string {
    const trimmedBase = this.baseUrl.replace(/\/+$/, '');
    const trimmedPath = path.replace(/^\/+/, '');
    return `${trimmedBase}/${trimmedPath}`;
  }

  /** Skips null/undefined keys so the URL stays clean. */
  private toHttpParams(params?: QueryParams): HttpParams {
    let httpParams = new HttpParams();
    if (!params) return httpParams;

    for (const [key, value] of Object.entries(params)) {
      if (value === null || value === undefined || value === '') continue;
      httpParams = httpParams.set(key, String(value));
    }
    return httpParams;
  }
}
