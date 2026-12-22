import { Component, computed, inject, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { NIL as NIL_GUID } from 'uuid';
import { BaseService } from '../../../../../core/services/base.service';
import { Modal } from '../../../../../shared/components/modal/modal';
import { AutoTrimDirective } from '../../../../../shared/directives/auto-trim.directive';
import { UppercaseDirective } from '../../../../../shared/directives/uppercase.directive';
import { ContractTypeFacade } from '../../data-access/contract-type.facade';
import { ContractTypeModel } from '../../data-access/contract-type.model';

@Component({
  selector: 'app-contract-type-modal',
  imports: [Modal, ReactiveFormsModule, TranslatePipe, AutoTrimDirective, UppercaseDirective],
  templateUrl: './contract-type-modal.html',
  styleUrl: './contract-type-modal.scss',
})
export class ContractTypeModal {
  private readonly baseService = inject(BaseService);
  private readonly facade = inject(ContractTypeFacade);

  //#region //@ PROPS

  readonly saveSuccess = output<void>();

  //#endregion

  //#region //@ STATE

  readonly isSaving = signal(false);

  readonly contractTypeForm = new FormGroup({
    id: new FormControl<string | null>(null),
    contractTypeCode: new FormControl<string | null>(null),
    contractTypeName: new FormControl<string | null>(null, {
      validators: [Validators.required],
    }),
    note: new FormControl<string | null>(null),
  });

  //* toSignal() chuyển đổi luồng thay đổi giá trị của form (Observable) sang Signal
  private readonly currentId = toSignal(this.contractTypeForm.controls.id.valueChanges, {
    initialValue: this.contractTypeForm.controls.id.value,
  });

  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly title = computed(() => (this.currentId() ? 'common.update' : 'common.create'));

  //#endregion

  //#region //@ METHODS

  initCreateForm() {
    this.contractTypeForm.reset({
      id: null,
      contractTypeCode: null,
      contractTypeName: null,
      note: null,
    });
  }

  initUpdateForm(item: ContractTypeModel) {
    this.contractTypeForm.patchValue({
      id: item.id || null,
      contractTypeCode: item.contractTypeCode || null,
      contractTypeName: item.contractTypeName || null,
      note: item.note || null,
    });
  }

  async handleSave() {
    if (this.isSaving()) return;

    if (this.contractTypeForm.invalid) {
      //* markAllAsTouched() đánh dấu tất cả các field đã được tương tác để hiển thị lỗi validation.
      this.contractTypeForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    //* getRawValue() lấy toàn bộ giá trị của form, kể cả ô bị disabled
    const payload = this.contractTypeForm.getRawValue() as unknown as ContractTypeModel;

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
