import { InjectionToken } from '@angular/core';

// Assignment of API_BASE_URL is used in app.module.ts to provide the actual value, which is read from environment.ts. This allows us to easily switch API endpoints for different environments (development, staging, production) without changing the code.
// new InjectionToken<string>('API_BASE_URL2222222'); use to define name in log such as 'NullInjectorError: No provider for API_BASE_URL2222222!'
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
