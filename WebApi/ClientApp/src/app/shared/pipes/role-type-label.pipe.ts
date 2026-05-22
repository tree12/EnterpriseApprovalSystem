import { Pipe, PipeTransform } from '@angular/core';

import { RoleType } from '@core/models/role-type.enum';

const LABELS: Readonly<Record<RoleType, string>> = {
  [RoleType.Employee]:       'Employee',
  [RoleType.LineManager]:    'Line Manager',
  [RoleType.DepartmentHead]: 'Department Head',
  [RoleType.Executive]:      'Executive / CFO',
  [RoleType.Finance]:        'Finance',
  [RoleType.Admin]:          'Administrator'
};

@Pipe({ name: 'roleTypeLabel', standalone: true })
export class RoleTypeLabelPipe implements PipeTransform {
  transform(value: RoleType | null | undefined): string {
    if (value === null || value === undefined) return '';
    return LABELS[value] ?? `Role ${value}`;
  }
}
