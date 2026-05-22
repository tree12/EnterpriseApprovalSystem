import { ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth/auth.service';
import { jwtInterceptor } from '@core/auth/jwt.interceptor';
import { errorInterceptor } from '@core/http/error.interceptor';
import { API_BASE_URL } from '@core/http/api-base-url.token';
import { environment } from '@env/environment';

import { APP_ROUTES } from './app.routes';

// Max time the app will wait for `restoreFromStorage()` to finish before
// proceeding with bootstrap. If the backend is unreachable we must NOT block
// the UI forever — the route guards will simply redirect to /login.
const AUTH_RESTORE_TIMEOUT_MS = 3000;

// ---------------------------------------------------------------------------
// Application bootstrap configuration.
//
// Anything required globally — HTTP transport, router, interceptors,
// charts, the API base URL token, and the auth-restore initializer —
// is wired up exactly once here. Feature modules never have to think
// about it.
// ---------------------------------------------------------------------------

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),

    provideRouter(APP_ROUTES, withComponentInputBinding()),

    provideHttpClient(
      // Note: order matters — JWT runs first (mutates request),
      // then the response flows back through errorInterceptor.
      withInterceptors([jwtInterceptor, errorInterceptor])
    ),

    provideCharts(withDefaultRegisterables()),

    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },

    // -----------------------------------------------------------------------
    // On page reload, rehydrate the user profile from the saved JWT before
    // the first route resolves. Without this, the auth guard would briefly
    // see "not authenticated" and bounce the user to /login on every refresh.
    //
    // We race the restore against a short timeout: if the backend is down
    // (or extremely slow) we MUST still let the app boot — otherwise the
    // page stays completely blank with no error in the console.
    // -----------------------------------------------------------------------
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      const restore$ = auth.restoreFromStorage();
      if (!restore$) return;

      return Promise.race([
        firstValueFrom(restore$).catch(() => undefined),
        new Promise<void>(resolve => setTimeout(resolve, AUTH_RESTORE_TIMEOUT_MS))
      ]);
    })
  ]
};
