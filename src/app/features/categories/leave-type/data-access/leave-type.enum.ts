import { EnumOption, EnumOptionConfig } from '../../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum LeaveTypeEnum {
  Paid = 'Paid',
  Unpaid = 'Unpaid',
  SocialInsurance = 'SocialInsurance',
  Compensatory = 'Compensatory',
  OnDuty = 'OnDuty',
  PartiallyPaid = 'PartiallyPaid',
}

export const LEAVE_TYPE_CONFIG: Record<string, EnumOptionConfig> = {
  [LeaveTypeEnum.Paid]: {
    label: 'leaveType.paid',
    icon: 'fa-money-bill-wave',
    cssClass: 'badge-teal',
  },
  [LeaveTypeEnum.Unpaid]: {
    label: 'leaveType.unpaid',
    icon: 'fa-ban',
    cssClass: 'badge-rose',
  },
  [LeaveTypeEnum.SocialInsurance]: {
    label: 'leaveType.socialInsurance',
    icon: 'fa-shield-heart',
    cssClass: 'badge-blue',
  },
  [LeaveTypeEnum.Compensatory]: {
    label: 'leaveType.compensatory',
    icon: 'fa-clock-rotate-left',
    cssClass: 'badge-indigo',
  },
  [LeaveTypeEnum.OnDuty]: {
    label: 'leaveType.onDuty',
    icon: 'fa-briefcase',
    cssClass: 'badge-cyan',
  },
  [LeaveTypeEnum.PartiallyPaid]: {
    label: 'leaveType.partiallyPaid',
    icon: 'fa-percent',
    cssClass: 'badge-orange',
  },
  default: {
    label: '',
    cssClass: 'badge-secondary',
  },
};

export const LEAVE_TYPE_PILL_CLASS: Record<string, string> = {
  [LeaveTypeEnum.Paid]: 'leave-pill-paid',
  [LeaveTypeEnum.Unpaid]: 'leave-pill-unpaid',
  [LeaveTypeEnum.SocialInsurance]: 'leave-pill-social-insurance',
  [LeaveTypeEnum.Compensatory]: 'leave-pill-compensatory',
  [LeaveTypeEnum.OnDuty]: 'leave-pill-on-duty',
  [LeaveTypeEnum.PartiallyPaid]: 'leave-pill-partially-paid',
  default: 'leave-pill-other',
};

export const LEAVE_TYPE_OPTIONS: EnumOption<LeaveTypeEnum>[] = Object.values(LeaveTypeEnum).map(
  (value) => ({
    value,
    label: LEAVE_TYPE_CONFIG[value]?.label ?? `leaveType.${value.toLowerCase()}`,
    cssClass: LEAVE_TYPE_CONFIG[value]?.cssClass ?? LEAVE_TYPE_CONFIG['default'].cssClass,
    icon: LEAVE_TYPE_CONFIG[value]?.icon,
  }),
);
