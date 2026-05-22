import { PermissionKey, Permissions } from '@core/models/permissions';

// ---------------------------------------------------------------------------
// Sidebar navigation model.
//
// Each item lists the permission(s) required to display it. Items with no
// permissions are visible to every authenticated user (e.g. "My Requests").
//
// Keeping this declarative makes adding a new menu entry a one-liner without
// touching the sidebar template.
// ---------------------------------------------------------------------------

export interface NavItem {
  readonly label: string;
  readonly path: string;
  readonly icon: string;
  readonly requires?: PermissionKey[];
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Dashboard',     path: '/dashboard',     icon: '📊', requires: [Permissions.DashboardView] },
  { label: 'My Requests',   path: '/requests',      icon: '📝' },
  { label: 'My Inbox',      path: '/requests/inbox', icon: '✅', requires: [Permissions.RequestApprove] },
  { label: 'All Requests',  path: '/requests/all',  icon: '📂', requires: [Permissions.RequestApprove, Permissions.FinanceProcess] },
  { label: 'New Request',   path: '/requests/new',  icon: '➕', requires: [Permissions.RequestCreate] },
  { label: 'Audit Logs',    path: '/audit',         icon: '🔍', requires: [Permissions.AuditView] }
] as const;
