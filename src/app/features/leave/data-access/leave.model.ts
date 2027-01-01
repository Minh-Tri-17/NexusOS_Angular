import { ApprovalStatus } from '../../../core/constants/app.enum';
import { LeaveTypeModel } from '../../categories/leave-type/data-access/leave-type.model';
import { EmployeeModel } from '../../employee/data-access/employee.model';
import { LeaveCapStatus } from './leave.enum';

export interface LeaveModel {
  id: string;
  leaveCode?: string | null;
  employeeId?: string | null;
  employeeName?: string | null;
  employee?: EmployeeModel | null;
  leaveTypeId?: string | null;
  leaveTypeName?: string | null;
  leaveType?: LeaveTypeModel | null;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  totalDays?: number | null;
  reason?: string | null;
  fileAttach?: string | null;
  approvalStatus?: ApprovalStatus | string | null;
  photo?: string | null;
  monthlyTotalDays?: number | null;
  monthlyCapPercent?: number | null;
  monthlyCapStatus?: LeaveCapStatus | string | null;
  isDelete?: boolean | null;

  note?: string | null;
  createdAt?: Date | null;
  createdBy?: string | null;
  updatedAt?: Date | null;
  updatedBy?: string | null;
}

export const LeaveFields: Record<keyof LeaveModel, string> = {
  id: 'Id',
  leaveCode: 'LeaveCode',
  employeeId: 'EmployeeId',
  employeeName: 'EmployeeName',
  employee: 'Employee',
  leaveTypeId: 'LeaveTypeId',
  leaveTypeName: 'LeaveTypeName',
  leaveType: 'LeaveType',
  startDate: 'StartDate',
  endDate: 'EndDate',
  totalDays: 'TotalDays',
  reason: 'Reason',
  fileAttach: 'FileAttach',
  approvalStatus: 'ApprovalStatus',
  photo: 'Photo',
  monthlyTotalDays: 'MonthlyTotalDays',
  monthlyCapPercent: 'MonthlyCapPercent',
  monthlyCapStatus: 'MonthlyCapStatus',
  isDelete: 'IsDelete',

  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};
