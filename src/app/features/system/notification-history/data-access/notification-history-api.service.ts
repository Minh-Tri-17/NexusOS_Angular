import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../../core/constants/api.constants';
import { Result } from '../../../../core/models/common.model';
import { PagingRequest, PagingResult } from '../../../../core/models/paging.model';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { NotificationHistoryModel } from './notification-history.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationHistoryApiService extends BaseApiService {
  //#region //@ METHODS

  create(data: NotificationHistoryModel) {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.notificationHistory.create, data);
  }

  update(data: NotificationHistoryModel) {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.notificationHistory.update, data);
  }

  getById(id: string) {
    return this.getHttp<Result<NotificationHistoryModel>>(
      API_CONSTANTS.notificationHistory.getById,
      { id },
    );
  }

  getPaging(data: PagingRequest) {
    return this.postHttp<Result<PagingResult<NotificationHistoryModel>>>(
      API_CONSTANTS.notificationHistory.getPaging,
      data,
    );
  }

  softDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.notificationHistory.softDelete, ids);
  }

  hardDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.notificationHistory.hardDelete, ids);
  }

  import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<boolean>>(API_CONSTANTS.notificationHistory.import, formData);
  }

  export(data: PagingRequest) {
    return this.postBlobHttp(API_CONSTANTS.notificationHistory.export, data);
  }

  //#endregion
}
