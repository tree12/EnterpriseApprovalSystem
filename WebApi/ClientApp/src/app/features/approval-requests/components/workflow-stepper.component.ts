import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';

import { ApprovalStep } from '@core/models/approval-request.models';
import { RoleType } from '@core/models/role-type.enum';

// Vertical timeline of approval steps with coloured chips per state.

const ROLE_LABELS: Readonly<Record<RoleType, string>> = {
  [RoleType.Employee]:       'Employee',
  [RoleType.LineManager]:    'Line Manager',
  [RoleType.DepartmentHead]: 'Department Head',
  [RoleType.Executive]:      'Executive / CFO',
  [RoleType.Finance]:        'Finance',
  [RoleType.Admin]:          'Administrator'
};

@Component({
  selector: 'app-workflow-stepper',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  templateUrl: './workflow-stepper.component.html'
})
export class WorkflowStepperComponent {
  readonly steps = input.required<ApprovalStep[]>();

  protected roleLabel(role: RoleType): string {
    return ROLE_LABELS[role] ?? `Role ${role}`;
  }

  protected chipClass(step: ApprovalStep): string {
    if (!step.isCompleted) return 'bg-slate-200 text-slate-600';
    if (step.isApproved)   return 'bg-emerald-500 text-white';
    return 'bg-red-500 text-white';
  }

  protected chipIcon(step: ApprovalStep): string {
    if (!step.isCompleted) return String(step.stepOrder);
    if (step.isApproved)   return '✓';
    return '✗';
  }
}
