import { inject, Injectable } from '@angular/core';
import { PagingRequest } from '../../../../core/models/paging.model';
import { MailHistoryApiService } from './mail-history-api.service';
import { MailHistoryModel } from './mail-history.model';

@Injectable({
  providedIn: 'root',
})
export class MailHistoryFacade {
  private readonly api = inject(MailHistoryApiService);

  //#region //@ METHODS

  create(dto: MailHistoryModel) {
    return this.api.create(dto);
  }

  update(dto: MailHistoryModel) {
    return this.api.update(dto);
  }

  getById(id: string) {
    return this.api.getById(id);
  }

  getPaging(filter: PagingRequest) {
    return this.api.getPaging(filter);
  }

  softDelete(ids: string[]) {
    return this.api.softDelete(ids);
  }

  hardDelete(ids: string[]) {
    return this.api.hardDelete(ids);
  }

  import(file: File) {
    return this.api.import(file);
  }

  export(filter: PagingRequest) {
    return this.api.export(filter);
  }

  //#endregion
}
