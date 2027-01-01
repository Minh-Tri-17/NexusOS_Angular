import { EnumOption, EnumOptionConfig } from '../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum LeaveCapStatus {
  Normal = 'Normal',
  Warning = 'Warning',
  Exceeded = 'Exceeded',
}

export const LEAVE_CAP_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [LeaveCapStatus.Normal]: {
    label: 'leave.capNormal',
    cssClass: 'is-normal',
  },
  [LeaveCapStatus.Warning]: {
    label: 'leave.capWarning',
    cssClass: 'is-warning',
  },
  [LeaveCapStatus.Exceeded]: {
    label: 'leave.capExceeded',
    cssClass: 'is-exceeded',
  },
  default: {
    label: '',
    cssClass: '',
  },
};
