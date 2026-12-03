import { inject, Injectable } from '@angular/core';
import { PagingRequest } from '../../../../core/models/paging.model';
import { NotificationHistoryApiService } from './notification-history-api.service';
import { NotificationHistoryModel } from './notification-history.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationHistoryFacade {
  private readonly api = inject(NotificationHistoryApiService);

  //#region //@ METHODS

  create(dto: NotificationHistoryModel) {
    return this.api.create(dto);
  }

  update(dto: NotificationHistoryModel) {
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
