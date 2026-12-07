import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../../core/constants/api.constants';
import { Result } from '../../../../core/models/common.model';
import { BaseApiService } from '../../../../core/services/base-api.service';
import {
  SystemBrandingModel,
  SystemHealthModel,
  SystemSettingBatchItemModel,
  SystemSettingChangeLogModel,
  SystemSettingModel,
} from './system-setting.model';

@Injectable({
  providedIn: 'root',
})
export class SystemSettingApiService extends BaseApiService {
  //#region //@ METHODS

  getAllSettings(group?: string): Promise<Result<SystemSettingModel[]>> {
    return this.getHttp<Result<SystemSettingModel[]>>(
      API_CONSTANTS.systemSetting.getAllSettings,
      group ? { group } : undefined,
    );
  }

  getBranding(): Promise<Result<SystemBrandingModel>> {
    return this.getHttp<Result<SystemBrandingModel>>(API_CONSTANTS.systemSetting.getBranding);
  }

  saveBatch(items: SystemSettingBatchItemModel[]): Promise<Result<boolean>> {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.systemSetting.saveBatch, items);
  }

  resetDefaults(): Promise<Result<boolean>> {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.systemSetting.resetDefaults, {});
  }

  getSystemHealth(): Promise<Result<SystemHealthModel>> {
    return this.getHttp<Result<SystemHealthModel>>(API_CONSTANTS.systemSetting.getSystemHealth);
  }

  getRecentChanges(top = 10): Promise<Result<SystemSettingChangeLogModel[]>> {
    return this.getHttp<Result<SystemSettingChangeLogModel[]>>(
      API_CONSTANTS.systemSetting.getRecentChanges,
      { top },
    );
  }

  //#endregion
}
