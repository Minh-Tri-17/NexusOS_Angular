import { EnumOption, EnumOptionConfig } from '../models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum FilterType {
  string = 'String',
  number = 'Number',
  date = 'Date',
  boolean = 'Boolean',
  guid = 'Guid',
}

export enum FilterOperator {
  like = 'Like',
  equal = 'Equal',
  notEqual = 'NotEqual',
  greaterThan = 'GreaterThan',
  greaterOrEqual = 'GreaterOrEqual',
  lessThan = 'LessThan',
  lessOrEqual = 'LessOrEqual',
  between = 'Between',
  contains = 'Contains',
}

export enum ApprovalStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
  Cancelled = 'Cancelled',
}

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

export enum SentStatus {
  Sent = 'Sent',
  Failed = 'Failed',
}

export const APPROVAL_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [ApprovalStatus.Pending]: {
    label: 'common.pending',
    icon: 'fa-hourglass-half',
    cssClass: 'badge-amber',
  },
  [ApprovalStatus.Approved]: {
    label: 'common.approved',
    icon: 'fa-check-double',
    cssClass: 'badge-teal',
  },
  [ApprovalStatus.Rejected]: {
    label: 'common.rejected',
    icon: 'fa-xmark',
    cssClass: 'badge-rose',
  },
  [ApprovalStatus.Cancelled]: {
    label: 'common.cancelled',
    icon: 'fa-ban',
    cssClass: 'badge-slate',
  },
  default: {
    label: '',
    cssClass: 'badge-secondary',
  },
};

export const GENDER_CONFIG: Record<string, EnumOptionConfig> = {
  [Gender.Male]: {
    label: 'common.male',
    icon: 'fa-mars',
    cssClass: 'badge-blue',
  },
  [Gender.Female]: {
    label: 'common.female',
    icon: 'fa-venus',
    cssClass: 'badge-purple',
  },
  [Gender.Other]: {
    label: 'common.other',
    icon: 'fa-genderless',
    cssClass: 'badge-amber',
  },
  default: {
    label: '',
    cssClass: 'badge-secondary',
  },
};

export const SENT_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [SentStatus.Sent]: {
    label: 'common.sent',
    icon: 'fa-circle-check',
    cssClass: 'badge-green',
  },
  [SentStatus.Failed]: {
    label: 'common.failed',
    icon: 'fa-triangle-exclamation',
    cssClass: 'badge-red',
  },
  default: {
    label: 'common.sent',
    icon: 'fa-circle-check',
    cssClass: 'badge-green',
  },
};

export const APPROVAL_STATUS_OPTIONS: EnumOption<ApprovalStatus>[] = Object.values(
  ApprovalStatus,
).map((value) => ({
  value,
  label: APPROVAL_STATUS_CONFIG[value]?.label ?? `common.${value.toLowerCase()}`,
  cssClass: APPROVAL_STATUS_CONFIG[value]?.cssClass ?? APPROVAL_STATUS_CONFIG['default'].cssClass,
  icon: APPROVAL_STATUS_CONFIG[value]?.icon,
}));

export const GENDER_OPTIONS: EnumOption<Gender>[] = Object.values(Gender).map((value) => ({
  value,
  label: GENDER_CONFIG[value]?.label ?? `common.${value.toLowerCase()}`,
  cssClass: GENDER_CONFIG[value]?.cssClass ?? GENDER_CONFIG['default'].cssClass,
  icon: GENDER_CONFIG[value]?.icon,
}));

export const SENT_STATUS_OPTIONS: EnumOption<SentStatus>[] = Object.values(SentStatus).map(
  (value) => ({
    value,
    label: SENT_STATUS_CONFIG[value]?.label ?? `common.${value.toLowerCase()}`,
    cssClass: SENT_STATUS_CONFIG[value]?.cssClass ?? SENT_STATUS_CONFIG['default'].cssClass,
    icon: SENT_STATUS_CONFIG[value]?.icon ?? SENT_STATUS_CONFIG['default'].icon,
  }),
);
