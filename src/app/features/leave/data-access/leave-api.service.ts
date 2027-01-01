import { Injectable } from '@angular/core';
import { API_CONSTANTS } from '../../../core/constants/api.constants';
import { Result } from '../../../core/models/common.model';
import { PagingRequest, PagingResult } from '../../../core/models/paging.model';
import { BaseApiService } from '../../../core/services/base-api.service';
import { LeaveModel } from './leave.model';

@Injectable({
  providedIn: 'root',
})
export class LeaveApiService extends BaseApiService {
  //#region //@ METHODS

  create(data: LeaveModel) {
    return this.postHttp<Result<boolean>>(API_CONSTANTS.leave.create, data);
  }

  update(data: LeaveModel) {
    return this.patchHttp<Result<boolean>>(API_CONSTANTS.leave.update, data);
  }

  getById(id: string) {
    return this.getHttp<Result<LeaveModel>>(API_CONSTANTS.leave.getById, { id });
  }

  getPaging(data: PagingRequest) {
    return this.postHttp<Result<PagingResult<LeaveModel>>>(
      API_CONSTANTS.leave.getPaging,
      data,
    );
  }

  softDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.leave.softDelete, ids);
  }

  hardDelete(ids: string[]) {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.leave.hardDelete, ids);
  }

  import(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<boolean>>(API_CONSTANTS.leave.import, formData);
  }

  export(data: PagingRequest) {
    return this.postBlobHttp(API_CONSTANTS.leave.export, data);
  }

  //#endregion
}
