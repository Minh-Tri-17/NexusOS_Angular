import { inject, Injectable } from '@angular/core';
import { SystemSettingApiService } from './system-setting-api.service';
import { SystemSettingBatchItemModel } from './system-setting.model';

@Injectable({
  providedIn: 'root',
})
export class SystemSettingFacade {
  private readonly api = inject(SystemSettingApiService);

  //#region //@ METHODS

  getAllSettings(group?: string) {
    return this.api.getAllSettings(group);
  }

  getBranding() {
    return this.api.getBranding();
  }

  saveBatch(items: SystemSettingBatchItemModel[]) {
    return this.api.saveBatch(items);
  }

  resetDefaults() {
    return this.api.resetDefaults();
  }

  getSystemHealth() {
    return this.api.getSystemHealth();
  }

  getRecentChanges(top = 10) {
    return this.api.getRecentChanges(top);
  }

  //#endregion
}
