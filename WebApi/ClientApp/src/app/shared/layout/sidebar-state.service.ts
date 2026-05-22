import { Injectable, signal } from '@angular/core';

// ---------------------------------------------------------------------------
// SidebarStateService — shared open/close state for the mobile sidebar.
//
// Owned by neither topbar nor sidebar individually; both inject this service
// to coordinate. The topbar's hamburger button toggles it, the sidebar
// reads it to slide in/out, and clicking a nav link closes it (so on mobile
// the user actually sees the new page they navigated to).
//
// On desktop (md+ breakpoint) this state is effectively ignored — the
// sidebar is always visible thanks to `md:translate-x-0`.
// ---------------------------------------------------------------------------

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
