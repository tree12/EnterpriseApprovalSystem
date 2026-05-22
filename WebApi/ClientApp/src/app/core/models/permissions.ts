// Mirrors Domain/Common/Permissions.cs — the canonical permission keys
// shared between API and UI. The UI hides/disables actions when a key is
// absent from the current user, but the API ALWAYS re-checks server-side.
export const Permissions = {
  RequestCreate:   'Request:Create',
  RequestApprove:  'Request:Approve',
  RequestView:     'Request:View',
  FinanceProcess:  'Finance:Process',
  DashboardView:   'Dashboard:View',
  AuditView:       'Audit:View'
} as const;

export type PermissionKey = typeof Permissions[keyof typeof Permissions];
