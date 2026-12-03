import { EnumOption, EnumOptionConfig } from '../../../../core/models/enum.model';

export type { EnumOption, EnumOptionConfig };

export enum MailSentStatus {
  Sent = 'Sent',
  Failed = 'Failed',
}

export const MAIL_SENT_STATUS_CONFIG: Record<string, EnumOptionConfig> = {
  [MailSentStatus.Sent]: {
    label: 'Sent',
    icon: 'fa-circle-check',
    cssClass: 'badge-green',
  },
  [MailSentStatus.Failed]: {
    label: 'Failed',
    icon: 'fa-triangle-exclamation',
    cssClass: 'badge-red',
  },
};

export const MAIL_SENT_STATUS_OPTIONS: EnumOption<MailSentStatus>[] = Object.values(
  MailSentStatus,
).map((value) => ({
  value,
  label: MAIL_SENT_STATUS_CONFIG[value]?.label ?? value,
  cssClass: MAIL_SENT_STATUS_CONFIG[value]?.cssClass ?? 'badge-secondary',
  icon: MAIL_SENT_STATUS_CONFIG[value]?.icon,
}));
