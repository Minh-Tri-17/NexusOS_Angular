import { inject, Injectable } from '@angular/core';
import { PagingRequest } from '../../../../core/models/paging.model';
import { MailTemplateApiService } from './mail-template-api.service';
import { MailTemplateModel } from './mail-template.model';

@Injectable({
  providedIn: 'root',
})
export class MailTemplateFacade {
  private readonly api = inject(MailTemplateApiService);

  //#region //@ METHODS

  create(dto: MailTemplateModel) {
    return this.api.create(dto);
  }

  update(dto: MailTemplateModel) {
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
