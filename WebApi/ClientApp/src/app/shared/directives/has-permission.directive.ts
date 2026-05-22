import { Directive, Input, TemplateRef, ViewContainerRef, inject } from '@angular/core';

import { AuthService } from '@core/auth/auth.service';
import { PermissionKey } from '@core/models/permissions';

// ---------------------------------------------------------------------------
// [hasPermission] structural directive — renders content only when the
// current user has AT LEAST ONE of the specified permissions.
//
// Usage:
//   <button *hasPermission="[Permissions.RequestApprove]">Approve</button>
//
// Notes:
//   * This is a UI affordance, NOT a security boundary. The API re-checks.
//   * We pick `hasAny` semantics (any-of) because most buttons unlock when
//     the user holds either Approve or Admin — fewer template gymnastics.
// ---------------------------------------------------------------------------

@Directive({
  selector: '[hasPermission]',
  standalone: true
})
export class HasPermissionDirective {
  private readonly tpl = inject(TemplateRef<unknown>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly auth = inject(AuthService);

  private isRendered = false;

  @Input()
  set hasPermission(required: PermissionKey | PermissionKey[]) {
    const keys = Array.isArray(required) ? required : [required];
    const allowed = this.auth.hasAny(...keys);
    this.syncView(allowed);
  }

  private syncView(allowed: boolean): void {
    if (allowed && !this.isRendered) {
      this.vcr.createEmbeddedView(this.tpl);
      this.isRendered = true;
    } else if (!allowed && this.isRendered) {
      this.vcr.clear();
      this.isRendered = false;
    }
  }
}
