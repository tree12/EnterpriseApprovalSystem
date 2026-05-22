// Mirrors Application/AuditLogs/Queries/GetAuditLogs/AuditLogDto.
import { AuditActionType } from './audit-action-type.enum';

export interface AuditLog {
  id: number;
  timestampUtc: string;
  userId: number | null;
  userName: string | null;
  actionType: AuditActionType;
  entityName: string;
  entityId: string;
  oldValue: string | null;
  newValue: string | null;
  notes: string | null;
}

export interface AuditLogFilter {
  entityName?: string | null;
  entityId?: string | null;
  pageNumber?: number;
  pageSize?: number;
}
