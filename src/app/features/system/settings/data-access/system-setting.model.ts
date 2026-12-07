import {
  SystemHealthStatus,
  SystemSettingGroup,
  SystemSettingKey,
  SystemSettingValueType,
} from './system-setting.enum';

export interface SystemSettingModel {
  id: string;
  systemSettingCode?: string | null;
  systemSettingName?: string | null;
  settingGroup?: SystemSettingGroup | string | null;
  settingKey?: SystemSettingKey | string | null;
  settingValue?: string | null;
  valueType?: SystemSettingValueType | string | null;
  isDelete?: boolean | null;
  note?: string | null;
  createdAt?: Date | string | null;
  createdBy?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
}

export interface SystemSettingBatchItemModel {
  settingGroup: SystemSettingGroup | string;
  settingKey: SystemSettingKey | string;
  settingValue?: string | null;
  valueType?: SystemSettingValueType | string | null;
  systemSettingName?: string | null;
  note?: string | null;
}

export interface SystemHealthModel {
  overallStatus: SystemHealthStatus | string;
  databaseStatus: SystemHealthStatus | string;
  redisStatus: SystemHealthStatus | string;
  smtpStatus: SystemHealthStatus | string;
  fileStorageStatus: SystemHealthStatus | string;
  checkedAt: Date | string;
}

export interface SystemSettingChangeLogModel {
  id: string;
  settingGroup?: SystemSettingGroup | string | null;
  settingKey?: SystemSettingKey | string | null;
  systemSettingName?: string | null;
  settingValue?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
  updatedByName?: string | null;
  updatedByAvatar?: string | null;
}

export interface SystemBrandingModel {
  orgName: string;
  orgLogoUrl: string;
  industrySector: string;
}
