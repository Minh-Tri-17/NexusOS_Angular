import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../../core/constants/api.constants';
import { Result } from '../../../../core/models/common.model';
import { PagingRequest, PagingResult } from '../../../../core/models/paging.model';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { MailHistoryModel } from './mail-history.model';

@Injectable({
  providedIn: 'root',
})
export class MailHistoryApiService extends BaseApiService {
  //#region //@ METHODS

  create(data: MailHistoryModel) {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.mailHistory.create, data);
  }

  update(data: MailHistoryModel) {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.mailHistory.update, data);
  }

  getById(id: string) {
    return this.getHttp<Result<MailHistoryModel>>(API_CONSTANTS.mailHistory.getById, { id });
  }

  getPaging(data: PagingRequest) {
    return this.postHttp<Result<PagingResult<MailHistoryModel>>>(
      API_CONSTANTS.mailHistory.getPaging,
      data,
    );
  }

  softDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.mailHistory.softDelete, ids);
  }

  hardDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.mailHistory.hardDelete, ids);
  }

  import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<boolean>>(API_CONSTANTS.mailHistory.import, formData);
  }

  export(data: PagingRequest) {
    return this.postBlobHttp(API_CONSTANTS.mailHistory.export, data);
  }

  //#endregion
}
