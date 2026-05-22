import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DatePipe } from '@angular/common';

import { ApprovalStep } from '@core/models/approval-request.models';
import { RoleTypeLabelPipe } from '@shared/pipes/role-type-label.pipe';

// ---------------------------------------------------------------------------
// <app-workflow-stepper> — vertical timeline visualising each approval step.
//
// For each step we render:
//   * Step order indicator (numbered chip, coloured by state).
//   * Required role + approver name.
//   * Approve/Reject outcome and comment, when completed.
//
// State per step:
//   completed + isApproved=true   → green ✓
//   completed + isApproved=false  → red ✗
//   not completed                 → grey ⏳
// ---------------------------------------------------------------------------

type StepState = 'approved' | 'rejected' | 'pending';

interface StepVisual {
  readonly step: ApprovalStep;
  readonly state: StepState;
  readonly chipClass: string;
  readonly iconText: string;
}

@Component({
  selector: 'app-workflow-stepper',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RoleTypeLabelPipe],
  template: `
    <ol class="space-y-4">
      @for (item of visuals(); track item.step.stepOrder) {
        <li class="flex gap-4">
          <div class="flex flex-col items-center">
            <div
              class="h-9 w-9 rounded-full flex items-center justify-center text-sm font-semibold"
              [class]="item.chipClass"
            >{{ item.iconText }}</div>
            @if (!$last) {
              <div class="w-px flex-1 bg-slate-200 mt-2"></div>
            }
          </div>

          <div class="flex-1 pb-4">
            <div class="text-sm font-medium text-slate-800">
              Step {{ item.step.stepOrder }} · {{ item.step.requiredRole | roleTypeLabel }}
            </div>
            <div class="text-sm text-slate-500">Approver: {{ item.step.approverName }}</div>

            @if (item.step.isCompleted) {
              <div class="mt-1 text-xs text-slate-500">
                {{ item.step.completedAtUtc | date:'medium' }}
              </div>
              @if (item.step.comment) {
                <div class="mt-2 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded px-3 py-2">
                  💬 {{ item.step.comment }}
                </div>
              }
            } @else {
              <div class="mt-1 text-xs text-amber-600">Pending</div>
            }
          </div>
        </li>
      }
    </ol>
  `
})
export class WorkflowStepperComponent {
  readonly steps = input.required<ApprovalStep[]>();

  protected readonly visuals = computed<StepVisual[]>(() =>
    this.steps().map(step => toVisual(step))
  );
}

function toVisual(step: ApprovalStep): StepVisual {
  if (!step.isCompleted) {
    return { step, state: 'pending', chipClass: 'bg-slate-200 text-slate-600', iconText: String(step.stepOrder) };
  }
  if (step.isApproved) {
    return { step, state: 'approved', chipClass: 'bg-emerald-500 text-white', iconText: '✓' };
  }
  return { step, state: 'rejected', chipClass: 'bg-red-500 text-white', iconText: '✗' };
}
