import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../../core/constants/api.constants';
import { Result } from '../../../../core/models/common.model';
import { PagingRequest, PagingResult } from '../../../../core/models/paging.model';
import { BaseApiService } from '../../../../core/services/base-api.service';
import { MailTemplateModel } from './mail-template.model';

@Injectable({
  providedIn: 'root',
})
export class MailTemplateApiService extends BaseApiService {
  //#region //@ METHODS

  create(data: MailTemplateModel) {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.mailTemplate.create, data);
  }

  update(data: MailTemplateModel) {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.mailTemplate.update, data);
  }

  getById(id: string) {
    return this.getHttp<Result<MailTemplateModel>>(API_CONSTANTS.mailTemplate.getById, { id });
  }

  getPaging(data: PagingRequest) {
    return this.postHttp<Result<PagingResult<MailTemplateModel>>>(
      API_CONSTANTS.mailTemplate.getPaging,
      data,
    );
  }

  softDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.mailTemplate.softDelete, ids);
  }

  hardDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.mailTemplate.hardDelete, ids);
  }

  import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<boolean>>(API_CONSTANTS.mailTemplate.import, formData);
  }

  export(data: PagingRequest) {
    return this.postBlobHttp(API_CONSTANTS.mailTemplate.export, data);
  }

  //#endregion
}
