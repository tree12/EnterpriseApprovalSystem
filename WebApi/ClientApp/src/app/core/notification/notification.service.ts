import { Injectable, signal } from '@angular/core';

// ---------------------------------------------------------------------------
// NotificationService — a tiny pub/sub for transient toast messages.
//
// Components push messages via `success/error/warning/info`, and the
// `<app-notification-host>` (mounted once at the app root) renders them.
//
// We deliberately avoid pulling in a third-party toast library so the
// dependency surface stays small and the component is fully restylable.
// ---------------------------------------------------------------------------

export type ToastKind = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  readonly id: number;
  readonly kind: ToastKind;
  readonly message: string;
}

const DEFAULT_TIMEOUT_MS = 4500;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _toasts = signal<Toast[]>([]);
  private nextId = 1;

  readonly toasts = this._toasts.asReadonly();

  success(message: string): void  { this.push('success', message); }
  error  (message: string): void  { this.push('error',   message); }
  warning(message: string): void  { this.push('warning', message); }
  info   (message: string): void  { this.push('info',    message); }

  dismiss(id: number): void {
    this._toasts.update(list => list.filter(t => t.id !== id));
  }

  private push(kind: ToastKind, message: string): void {
    const toast: Toast = { id: this.nextId++, kind, message };
    this._toasts.update(list => [...list, toast]);
    setTimeout(() => this.dismiss(toast.id), DEFAULT_TIMEOUT_MS);
  }
}
