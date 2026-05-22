// Mirrors Domain/Common/ApprovalLimits.cs — keeps the UI client-side
// validation aligned with the server's tiered approval thresholds.
export const ApprovalLimits = {
  MinAmount:           0,
  MaxAmount:           1_000_000,
  ManagerOnlyLimit:    10_000,
  DepartmentHeadLimit: 50_000
} as const;
