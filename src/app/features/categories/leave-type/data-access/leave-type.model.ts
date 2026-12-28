export interface LeaveTypeModel {
  id: string;
  leaveTypeCode?: string | null;
  leaveTypeName: string;
  leaveType?: string | null;
  isDelete?: boolean | null;

  note?: string | null;
  createdAt?: Date | null;
  createdBy?: string | null;
  updatedAt?: Date | null;
  updatedBy?: string | null;
}

export const LeaveTypeFields: Record<keyof LeaveTypeModel, string> = {
  id: 'Id',
  leaveTypeCode: 'LeaveTypeCode',
  leaveTypeName: 'LeaveTypeName',
  leaveType: 'LeaveType',
  isDelete: 'IsDelete',

  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};

