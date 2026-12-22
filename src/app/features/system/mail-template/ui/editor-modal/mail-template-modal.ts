import { Component, computed, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { NIL as NIL_GUID } from 'uuid';
import { BaseService } from '../../../../../core/services/base.service';
import { Modal } from '../../../../../shared/components/modal/modal';
import { AutoTrimDirective } from '../../../../../shared/directives/auto-trim.directive';
import { UppercaseDirective } from '../../../../../shared/directives/uppercase.directive';
import { MailTemplateFacade } from '../../data-access/mail-template.facade';
import { MailTemplateModel } from '../../data-access/mail-template.model';

@Component({
  selector: 'app-mail-template-modal',
  imports: [Modal, ReactiveFormsModule, TranslatePipe, AutoTrimDirective, UppercaseDirective],
  templateUrl: './mail-template-modal.html',
  styleUrl: './mail-template-modal.scss',
})
export class MailTemplateModal {
  private readonly baseService = inject(BaseService);
  private readonly facade = inject(MailTemplateFacade);

  //#region //@ PROPS

  readonly saveSuccess = output<void>();

  //#endregion

  //#region //@ STATE

  readonly isSaving = signal(false);

  readonly templateForm = new FormGroup({
    id: new FormControl<string | null>(null),
    mailTemplateCode: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(50)],
    }),
    mailTemplateName: new FormControl<string | null>(null, {
      validators: [Validators.required, Validators.maxLength(250)],
    }),
    mailTemplateSubject: new FormControl<string | null>(null, {
      validators: [Validators.required, Validators.maxLength(500)],
    }),
    mailTemplateContent: new FormControl<string | null>(null, {
      validators: [Validators.required],
    }),
    note: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(500)],
    }),
  });

  private readonly currentId = toSignal(this.templateForm.controls.id.valueChanges, {
    initialValue: this.templateForm.controls.id.value,
  });

  readonly title = computed(() => (this.currentId() ? 'common.update' : 'common.create'));

  //#endregion

  //#region //@ METHODS

  initCreateForm() {
    this.templateForm.reset({
      id: null,
      mailTemplateCode: null,
      mailTemplateName: null,
      mailTemplateSubject: null,
      mailTemplateContent: null,
      note: null,
    });
  }

  initUpdateForm(item: MailTemplateModel) {
    this.templateForm.patchValue({
      id: item.id || null,
      mailTemplateCode: item.mailTemplateCode || null,
      mailTemplateName: item.mailTemplateName || null,
      mailTemplateSubject: item.mailTemplateSubject || null,
      mailTemplateContent: item.mailTemplateContent || null,
      note: item.note || null,
    });
  }

  async handleSave() {
    if (this.isSaving()) return;

    if (this.templateForm.invalid) {
      this.templateForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    const payload = this.templateForm.getRawValue() as unknown as MailTemplateModel;

    try {
      if (payload.id) {
        await this.facade.update(payload);
      } else {
        payload.id = NIL_GUID;
        await this.facade.create(payload);
      }
      this.saveSuccess.emit();
      this.initCreateForm();
      this.baseService.closeModal();
    } catch {
    } finally {
      this.isSaving.set(false);
    }
  }

  //#endregion
}
