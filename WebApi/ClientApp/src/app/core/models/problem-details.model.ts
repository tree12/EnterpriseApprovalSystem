// RFC 7807 Problem Details — the shape returned by GlobalExceptionMiddleware
// on the backend. The `errors` extension is populated for validation failures.
export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}
