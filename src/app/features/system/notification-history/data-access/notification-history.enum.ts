import { EnumOption, EnumOptionConfig } from '../../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum NotificationSentStatus {
  Sent = 'Sent',
  Failed = 'Failed',
}

export const NOTIFICATION_SENT_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [NotificationSentStatus.Sent]: {
    label: 'Sent',
    icon: 'fa-circle-check',
    cssClass: 'badge-green',
  },
  [NotificationSentStatus.Failed]: {
    label: 'Failed',
    icon: 'fa-triangle-exclamation',
    cssClass: 'badge-red',
  },
  default: {
    label: 'Sent',
    icon: 'fa-circle-check',
    cssClass: 'badge-green',
  },
};

export const NOTIFICATION_SENT_STATUS_OPTIONS: EnumOption<NotificationSentStatus>[] = Object.values(
  NotificationSentStatus,
).map((value) => ({
  value,
  label: NOTIFICATION_SENT_STATUS_CONFIG[value]?.label ?? value,
  cssClass:
    NOTIFICATION_SENT_STATUS_CONFIG[value]?.cssClass ??
    NOTIFICATION_SENT_STATUS_CONFIG['default'].cssClass,
  icon:
    NOTIFICATION_SENT_STATUS_CONFIG[value]?.icon ?? NOTIFICATION_SENT_STATUS_CONFIG['default'].icon,
}));

export enum NotificationEntityType {
  Employee = 'Employee',
  Candidate = 'Candidate',
  LeaveRequest = 'LeaveRequest',
  Contract = 'Contract',
  User = 'User',
  Role = 'Role',
  NotificationTemplate = 'NotificationTemplate',
  MailTemplate = 'MailTemplate',
}

export const NOTIFICATION_ENTITY_TYPE_CONFIG: Record<string, EnumOptionConfig> = {
  [NotificationEntityType.Employee]: {
    label: 'common.employee',
    icon: 'fa-user-group',
    cssClass: 'bg-primary-subtle text-primary',
  },
  [NotificationEntityType.Candidate]: {
    label: 'common.candidate',
    icon: 'fa-user-plus',
    cssClass: 'bg-indigo-subtle text-indigo',
  },
  [NotificationEntityType.LeaveRequest]: {
    label: 'common.leaveRequest',
    icon: 'fa-calendar-check',
    cssClass: 'bg-warning-subtle text-warning',
  },
  [NotificationEntityType.Contract]: {
    label: 'sidebar.contracts',
    icon: 'fa-file-contract',
    cssClass: 'bg-danger-subtle text-danger',
  },
  [NotificationEntityType.User]: {
    label: 'common.user',
    icon: 'fa-user',
    cssClass: 'bg-success-subtle text-success',
  },
  [NotificationEntityType.Role]: {
    label: 'common.role',
    icon: 'fa-user-shield',
    cssClass: 'bg-teal-subtle text-teal',
  },
  [NotificationEntityType.NotificationTemplate]: {
    label: 'common.notification',
    icon: 'fa-bell',
    cssClass: 'bg-amber-subtle text-amber',
  },
  [NotificationEntityType.MailTemplate]: {
    label: 'common.email',
    icon: 'fa-envelope',
    cssClass: 'bg-purple-subtle text-purple',
  },
  default: {
    label: 'common.notification',
    icon: 'fa-bell',
    cssClass: 'bg-info-subtle text-info',
  },
};

export const NOTIFICATION_ENTITY_TYPE_OPTIONS: EnumOption<NotificationEntityType>[] = Object.values(
  NotificationEntityType,
).map((value) => ({
  value,
  label: NOTIFICATION_ENTITY_TYPE_CONFIG[value]?.label ?? value,
  cssClass:
    NOTIFICATION_ENTITY_TYPE_CONFIG[value]?.cssClass ??
    NOTIFICATION_ENTITY_TYPE_CONFIG['default'].cssClass,
  icon:
    NOTIFICATION_ENTITY_TYPE_CONFIG[value]?.icon ??
    NOTIFICATION_ENTITY_TYPE_CONFIG['default'].icon,
}));
