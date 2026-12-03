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
};

export const NOTIFICATION_SENT_STATUS_OPTIONS: EnumOption<NotificationSentStatus>[] = Object.values(
  NotificationSentStatus,
).map((value) => ({
  value,
  label: NOTIFICATION_SENT_STATUS_CONFIG[value]?.label ?? value,
  cssClass: NOTIFICATION_SENT_STATUS_CONFIG[value]?.cssClass ?? 'badge-secondary',
  icon: NOTIFICATION_SENT_STATUS_CONFIG[value]?.icon,
}));
