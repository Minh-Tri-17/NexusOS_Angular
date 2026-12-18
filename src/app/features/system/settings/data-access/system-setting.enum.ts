import { EnumOptionConfig } from '../../../../core/models/enum.model';

export type { EnumOptionConfig };

export enum SystemSettingGroup {
  General = 'General',
  Organization = 'Organization',
  Security = 'Security',
  Notifications = 'Notifications',
}

export enum SystemSettingValueType {
  Boolean = 'Boolean',
  String = 'String',
}

export enum SystemSettingKey {
  // General
  MaintenanceMode = 'MaintenanceMode',
  SelfServicePortal = 'SelfServicePortal',
  PayrollLock = 'PayrollLock',
  AutoBackups = 'AutoBackups',
  DateFormat = 'DateFormat',
  WorkWeek = 'WorkWeek',

  // Organization
  OrgLogoUrl = 'OrgLogoUrl',
  OrgName = 'OrgName',
  IndustrySector = 'IndustrySector',
  CompanySize = 'CompanySize',
  Timezone = 'Timezone',
  BaseCurrency = 'BaseCurrency',
  DefaultLanguage = 'DefaultLanguage',

  // Security
  Require2FA = 'Require2FA',
  SessionTimeout = 'SessionTimeout',

  // Notifications
  EmailNotifications = 'EmailNotifications',
  PushNotifications = 'PushNotifications',
  SmsBroadcasts = 'SmsBroadcasts',
}

export enum SystemHealthStatus {
  Healthy = 'Healthy',
  Degraded = 'Degraded',
  Unhealthy = 'Unhealthy',
  NotConfigured = 'NotConfigured',
}

export interface SystemHealthStatusConfig extends EnumOptionConfig {
  iconColorClass: string;
  pulseClass: string;
  overallLabel: string;
}

export const SYSTEM_HEALTH_STATUS_CONFIG: Record<string, SystemHealthStatusConfig> = {
  [SystemHealthStatus.Healthy]: {
    label: 'systemHealth.healthy',
    cssClass: 'badge-green',
    iconColorClass: 'text-success',
    pulseClass: '',
    overallLabel: 'systemHealth.allOperational',
  },
  [SystemHealthStatus.Degraded]: {
    label: 'systemHealth.degraded',
    cssClass: 'badge-amber',
    iconColorClass: 'text-warning',
    pulseClass: 'pulse-warning',
    overallLabel: 'systemHealth.degraded',
  },
  [SystemHealthStatus.NotConfigured]: {
    label: 'systemHealth.notConfigured',
    cssClass: 'badge-amber',
    iconColorClass: 'text-warning',
    pulseClass: 'pulse-warning',
    overallLabel: 'systemHealth.notConfigured',
  },
  [SystemHealthStatus.Unhealthy]: {
    label: 'systemHealth.unhealthy',
    cssClass: 'badge-red',
    iconColorClass: 'text-danger',
    pulseClass: 'pulse-danger',
    overallLabel: 'systemHealth.unhealthy',
  },
  default: {
    label: 'systemHealth.unknown',
    cssClass: 'badge-amber',
    iconColorClass: 'text-warning',
    pulseClass: 'pulse-warning',
    overallLabel: 'systemHealth.checking',
  },
};
