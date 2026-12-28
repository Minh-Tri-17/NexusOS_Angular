import { EnumOption, EnumOptionConfig } from '../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum LeaveApprovalStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Cancelled = 'Cancelled',
}

export enum LeaveCapStatus {
  Normal = 'Normal',
  Warning = 'Warning',
  Exceeded = 'Exceeded',
}

export const LEAVE_APPROVAL_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [LeaveApprovalStatus.Pending]: {
    label: 'leaveRequest.pending',
    icon: 'fa-hourglass-half',
    cssClass: 'badge-amber',
  },
  [LeaveApprovalStatus.Approved]: {
    label: 'leaveRequest.approved',
    icon: 'fa-check-double',
    cssClass: 'badge-teal',
  },
  [LeaveApprovalStatus.Rejected]: {
    label: 'leaveRequest.rejected',
    icon: 'fa-xmark',
    cssClass: 'badge-rose',
  },
  [LeaveApprovalStatus.Cancelled]: {
    label: 'leaveRequest.cancelled',
    icon: 'fa-ban',
    cssClass: 'badge-slate',
  },
  default: {
    label: '',
    cssClass: 'badge-secondary',
  },
};

export const LEAVE_APPROVAL_STATUS_OPTIONS: EnumOption<LeaveApprovalStatus>[] = Object.values(
  LeaveApprovalStatus,
).map((value) => ({
  value,
  label: LEAVE_APPROVAL_STATUS_CONFIG[value]?.label ?? `leaveRequest.${value.toLowerCase()}`,
  cssClass:
    LEAVE_APPROVAL_STATUS_CONFIG[value]?.cssClass ??
    LEAVE_APPROVAL_STATUS_CONFIG['default'].cssClass,
  icon: LEAVE_APPROVAL_STATUS_CONFIG[value]?.icon,
}));

export const LEAVE_CAP_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [LeaveCapStatus.Normal]: {
    label: 'leaveRequest.capNormal',
    cssClass: 'is-normal',
  },
  [LeaveCapStatus.Warning]: {
    label: 'leaveRequest.capWarning',
    cssClass: 'is-warning',
  },
  [LeaveCapStatus.Exceeded]: {
    label: 'leaveRequest.capExceeded',
    cssClass: 'is-exceeded',
  },
  default: {
    label: '',
    cssClass: '',
  },
};
