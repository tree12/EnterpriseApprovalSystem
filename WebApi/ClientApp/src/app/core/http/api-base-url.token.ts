import { InjectionToken } from '@angular/core';

// Injection token used by ApiClientService so the base URL is configurable
// per environment without the service knowing about `environment.ts` directly.
// This keeps the HTTP layer free of build-time concerns.
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
