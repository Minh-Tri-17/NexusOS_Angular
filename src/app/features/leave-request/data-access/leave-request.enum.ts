import { EnumOption, EnumOptionConfig } from '../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum LeaveCapStatus {
  Normal = 'Normal',
  Warning = 'Warning',
  Exceeded = 'Exceeded',
}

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
