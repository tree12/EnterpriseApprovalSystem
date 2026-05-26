import { Injectable, signal } from '@angular/core';

// Shared open/close state for the mobile sidebar.
// Topbar toggles it; sidebar reads it; nav-link clicks close it.
// Desktop ignores this state (sidebar is always visible).

@Injectable({ providedIn: 'root' })
export class SidebarStateService {
  private readonly _isOpen = signal(false);

  readonly isOpen = this._isOpen.asReadonly();

  toggle(): void {
    this._isOpen.update(v => !v);
  }

  open(): void {
    this._isOpen.set(true);
  }

  close(): void {
    this._isOpen.set(false);
  }
}
