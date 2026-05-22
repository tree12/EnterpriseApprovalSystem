// Mirrors the Application/ApprovalRequests/* DTOs and commands.
import { RequestStatus } from './request-status.enum';
import { RequestType } from './request-type.enum';
import { RoleType } from './role-type.enum';

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export enum RequestScope {
  Mine              = 0,
  PendingMyApproval = 1,
  All               = 2
}

export interface ApprovalRequestSummary {
  id: number;
  requestNumber: string;
  type: RequestType;
  title: string;
  amount: number;
  status: RequestStatus;
  requesterName: string;
  departmentName: string;
  createdAtUtc: string;
  submittedAtUtc: string | null;
}

export interface ApprovalStep {
  stepOrder: number;
  requiredRole: RoleType;
  approverId: number;
  approverName: string;
  isCompleted: boolean;
  isApproved: boolean | null;
  comment: string | null;
  completedAtUtc: string | null;
}

export interface Attachment {
  id: number;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  uploadedAtUtc: string;
}

export interface ApprovalRequestDetail {
  id: number;
  requestNumber: string;
  type: RequestType;
  title: string;
  justification: string;
  amount: number;
  status: RequestStatus;
  requestedById: number;
  requesterName: string;
  departmentName: string;
  createdAtUtc: string;
  submittedAtUtc: string | null;
  finalizedAtUtc: string | null;
  paidAtUtc: string | null;
  rejectionReason: string | null;
  steps: ApprovalStep[];
  attachments: Attachment[];
}

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

export interface CreateDraftCommand {
  type: RequestType;
  title: string;
  justification: string;
  amount: number;
}

export interface UpdateDraftCommand {
  id: number;
  type: RequestType;
  title: string;
  justification: string;
  amount: number;
}

export interface ApproveBody {
  comment: string | null;
}

export interface RejectBody {
  reason: string;
}
