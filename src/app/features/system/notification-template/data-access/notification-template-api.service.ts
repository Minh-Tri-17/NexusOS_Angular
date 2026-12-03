import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../../core/constants/api.constants';
import { Result } from '../../../../core/models/common.model';
import { PagingRequest, PagingResult } from '../../../../core/models/paging.model';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { NotificationTemplateModel } from './notification-template.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationTemplateApiService extends BaseApiService {
  //#region //@ METHODS

  create(data: NotificationTemplateModel) {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.notificationTemplate.create, data);
  }

  update(data: NotificationTemplateModel) {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.notificationTemplate.update, data);
  }

  getById(id: string) {
    return this.getHttp<Result<NotificationTemplateModel>>(
      API_CONSTANTS.notificationTemplate.getById,
      { id },
    );
  }

  getPaging(data: PagingRequest) {
    return this.postHttp<Result<PagingResult<NotificationTemplateModel>>>(
      API_CONSTANTS.notificationTemplate.getPaging,
      data,
    );
  }

  softDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.notificationTemplate.softDelete, ids);
  }

  hardDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.notificationTemplate.hardDelete, ids);
  }

  import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<boolean>>(API_CONSTANTS.notificationTemplate.import, formData);
  }

  export(data: PagingRequest) {
    return this.postBlobHttp(API_CONSTANTS.notificationTemplate.export, data);
  }

  //#endregion
}
