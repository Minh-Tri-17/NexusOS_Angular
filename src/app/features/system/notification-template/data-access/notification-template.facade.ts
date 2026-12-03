import { inject, Injectable } from '@angular/core';
import { PagingRequest } from '../../../../core/models/paging.model';
import { NotificationTemplateApiService } from './notification-template-api.service';
import { NotificationTemplateModel } from './notification-template.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationTemplateFacade {
  private readonly api = inject(NotificationTemplateApiService);

  //#region //@ METHODS

  create(dto: NotificationTemplateModel) {
    return this.api.create(dto);
  }

  update(dto: NotificationTemplateModel) {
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
