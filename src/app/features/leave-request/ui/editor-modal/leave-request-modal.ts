import { Component, computed, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { NIL as NIL_GUID } from 'uuid';
import { APPROVAL_STATUS_OPTIONS, ApprovalStatus } from '../../../../core/constants/app.enum';
import { FILE_SUB_FOLDERS, FILE_UPLOAD_RULES } from '../../../../core/models/file.model';
import { PagingRequest } from '../../../../core/models/paging.model';
import { BaseService } from '../../../../core/services/base.service';
import { FileApiService } from '../../../../core/services/file-api.service';
import { Modal } from '../../../../shared/components/modal/modal';
import { AutoTrimDirective } from '../../../../shared/directives/auto-trim.directive';
import { NumberOnlyDirective } from '../../../../shared/directives/number-only.directive';
import { SelectLoadingDirective } from '../../../../shared/directives/select-loading.directive';
import { UppercaseDirective } from '../../../../shared/directives/uppercase.directive';
import { FileNamePipe } from '../../../../shared/pipes/file-name.pipe';
import { LeaveTypeFacade } from '../../../categories/leave-type/data-access/leave-type.facade';
import { LeaveTypeModel } from '../../../categories/leave-type/data-access/leave-type.model';
import { EmployeeFacade } from '../../../employee/data-access/employee.facade';
import { EmployeeModel } from '../../../employee/data-access/employee.model';
import { LeaveCapStatus } from '../../data-access/leave-request.enum';
import { LeaveRequestFacade } from '../../data-access/leave-request.facade';
import { LeaveRequestModel } from '../../data-access/leave-request.model';

@Component({
  selector: 'app-leave-request-modal',
  imports: [
    Modal,
    ReactiveFormsModule,
    TranslatePipe,
    SelectLoadingDirective,
    AutoTrimDirective,
    UppercaseDirective,
    NumberOnlyDirective,
    FileNamePipe,
  ],
  templateUrl: './leave-request-modal.html',
  styleUrl: './leave-request-modal.scss',
})
export class LeaveRequestModal {
  private readonly baseService = inject(BaseService);
  private readonly fileApi = inject(FileApiService);
  private readonly facade = inject(LeaveRequestFacade);
  private readonly employeeFacade = inject(EmployeeFacade);
  private readonly leaveTypeFacade = inject(LeaveTypeFacade);

  //#region //@ PROPS

  readonly saveSuccess = output<void>();
  readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileAttachInput');
  readonly documentAccept = FILE_UPLOAD_RULES.document.accept;

  readonly approvalStatuses = APPROVAL_STATUS_OPTIONS;
  protected readonly LeaveCapStatus = LeaveCapStatus;

  //#endregion

  //#region //@ STATE

  readonly isSaving = signal(false);
  readonly isLoadingEmployee = signal(false);
  readonly isLoadingLeaveType = signal(false);
  readonly selectedFile = signal<File | null>(null);
  readonly employees = signal<EmployeeModel[]>([]);
  readonly leaveTypes = signal<LeaveTypeModel[]>([]);
  readonly monthlyCapDays = 7;
  private readonly monthlyUsageMap = signal<Map<string, number>>(new Map());
  private readonly originalEditDays = signal(0);
  private readonly originalEditEmployeeId = signal<string | null>(null);

  readonly leaveRequestForm = new FormGroup({
    id: new FormControl<string | null>(null),
    leaveRequestCode: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(50)],
    }),
    employeeId: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    leaveTypeId: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    startDate: new FormControl<string | null>(null, {
      validators: [Validators.required],
    }),
    endDate: new FormControl<string | null>(null, {
      validators: [Validators.required],
    }),
    totalDays: new FormControl<number | string | null>(null, {
      validators: [Validators.min(0), Validators.max(999.99)],
    }),
    reason: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(500)],
    }),
    fileAttach: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(500)],
    }),
    approvalStatus: new FormControl<ApprovalStatus | string>(ApprovalStatus.Pending, {
      validators: [Validators.maxLength(50)],
    }),
    note: new FormControl<string | null>(null, {
      validators: [Validators.maxLength(500)],
    }),
  });

  //* toSignal() chuyển đổi luồng thay đổi giá trị của form (Observable) sang Signal
  private readonly currentId = toSignal(this.leaveRequestForm.controls.id.valueChanges, {
    initialValue: this.leaveRequestForm.controls.id.value,
  });
  readonly currentTotalDays = toSignal(this.leaveRequestForm.controls.totalDays.valueChanges, {
    initialValue: this.leaveRequestForm.controls.totalDays.value,
  });
  private readonly currentEmployeeId = toSignal(
    this.leaveRequestForm.controls.employeeId.valueChanges,
    { initialValue: this.leaveRequestForm.controls.employeeId.value },
  );

  readonly currentEmployeeUsedDays = computed(() => {
    const empId = this.currentEmployeeId();
    if (!empId) return null;
    const rawUsed = this.monthlyUsageMap().get(empId);
    if (rawUsed == null) return null;
    const subtractOwn =
      this.currentId() && this.originalEditEmployeeId() === empId ? this.originalEditDays() : 0;
    return Math.max(0, Math.round((rawUsed - subtractOwn) * 100) / 100);
  });

  readonly projectedMonthlyDays = computed(() => {
    const used = this.currentEmployeeUsedDays();
    if (used == null) return null;
    const reqDays = Number(this.currentTotalDays()) || 0;
    return Math.round((used + reqDays) * 100) / 100;
  });

  readonly capAlertLevel = computed<LeaveCapStatus>(() => {
    const projected = this.projectedMonthlyDays();
    const reqDays = Number(this.currentTotalDays()) || 0;
    if (projected == null || reqDays <= 0) return LeaveCapStatus.Normal;
    if (projected > this.monthlyCapDays) return LeaveCapStatus.Exceeded;
    if (projected >= this.monthlyCapDays - 1) return LeaveCapStatus.Warning;
    return LeaveCapStatus.Normal;
  });

  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly title = computed(() => (this.currentId() ? 'common.update' : 'common.create'));

  //#endregion

  //#region //@ HELPERS

  onDateRangeChange() {
    const start = this.leaveRequestForm.controls.startDate.value;
    let end = this.leaveRequestForm.controls.endDate.value;
    if (!start) return;

    if (end && end < start) {
      end = start;
      this.leaveRequestForm.controls.endDate.setValue(end);
    }

    if (!end) return;

    const startDate = new Date(start);
    const endDate = new Date(end);
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return;

    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs >= 0) {
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
      this.leaveRequestForm.controls.totalDays.setValue(diffDays);
    }
  }

  async loadComboboxData() {
    await Promise.allSettled([this.loadEmployees(), this.loadLeaveTypes()]);
  }

  private async loadEmployees() {
    if (this.employees().length > 0) return;

    this.isLoadingEmployee.set(true);
    try {
      const filter: PagingRequest = { allowPaging: false };
      const res = await this.employeeFacade.getPaging(filter);
      this.employees.set(res.result?.items || []);
    } catch {
      this.employees.set([]);
    } finally {
      this.isLoadingEmployee.set(false);
    }
  }

  private async loadLeaveTypes() {
    if (this.leaveTypes().length > 0) return;

    this.isLoadingLeaveType.set(true);
    try {
      const filter: PagingRequest = { allowPaging: false };
      const res = await this.leaveTypeFacade.getPaging(filter);
      this.leaveTypes.set(res.result?.items || []);
    } catch {
      this.leaveTypes.set([]);
    } finally {
      this.isLoadingLeaveType.set(false);
    }
  }

  //#endregion

  //#region //@ METHODS

  handleFileSelect(event: Event) {
    const file = this.baseService.getSelectedFile(event);
    if (!file) return;

    if (!this.fileApi.validateFile(file, 'document')) {
      this.baseService.resetFileInput(this.fileInput());
      return;
    }

    this.selectedFile.set(file);
  }

  handleRemoveFile() {
    this.selectedFile.set(null);
    this.baseService.clearFileField(this.leaveRequestForm.controls.fileAttach, this.fileInput());
  }

  initCreateForm(prefill?: Partial<LeaveRequestModel>, usageMap?: Map<string, number>) {
    this.selectedFile.set(null);
    this.baseService.resetFileInput(this.fileInput());
    this.monthlyUsageMap.set(usageMap ?? new Map());
    this.originalEditDays.set(0);
    this.originalEditEmployeeId.set(null);
    this.leaveRequestForm.reset({
      id: null,
      leaveRequestCode: null,
      employeeId: prefill?.employeeId || '',
      leaveTypeId: '',
      startDate: this.baseService.formatDateForInput(prefill?.startDate),
      endDate: this.baseService.formatDateForInput(prefill?.endDate),
      totalDays: null,
      reason: null,
      fileAttach: null,
      approvalStatus: ApprovalStatus.Pending,
      note: null,
    });
    if (prefill?.startDate && prefill?.endDate) this.onDateRangeChange();
    this.loadComboboxData();
  }

  initUpdateForm(item: LeaveRequestModel, usageMap?: Map<string, number>) {
    this.selectedFile.set(null);
    this.baseService.resetFileInput(this.fileInput());
    const nextMap = new Map(usageMap ?? []);
    if (item.employeeId && item.monthlyTotalDays != null) {
      nextMap.set(item.employeeId, item.monthlyTotalDays);
    }
    this.monthlyUsageMap.set(nextMap);
    this.originalEditDays.set(
      item.approvalStatus === ApprovalStatus.Rejected ? 0 : Number(item.totalDays) || 0,
    );
    this.originalEditEmployeeId.set(item.employeeId || null);
    this.leaveRequestForm.patchValue({
      id: item.id || null,
      leaveRequestCode: item.leaveRequestCode || null,
      employeeId: item.employeeId || '',
      leaveTypeId: item.leaveTypeId || '',
      startDate: this.baseService.formatDateForInput(item.startDate),
      endDate: this.baseService.formatDateForInput(item.endDate),
      totalDays: item.totalDays ?? null,
      reason: item.reason || null,
      fileAttach: item.fileAttach || null,
      approvalStatus: (item.approvalStatus as ApprovalStatus) || ApprovalStatus.Pending,
      note: item.note || null,
    });
    this.loadComboboxData();
  }

  async handleSave() {
    if (this.isSaving()) return;

    if (this.leaveRequestForm.invalid) {
      //* markAllAsTouched() đánh dấu tất cả các field đã được tương tác để hiển thị lỗi validation.
      this.leaveRequestForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    //* getRawValue() lấy toàn bộ giá trị của form, kể cả ô bị disabled
    const formValue = this.leaveRequestForm.getRawValue();
    const payload: LeaveRequestModel = {
      ...(formValue as unknown as LeaveRequestModel),
      totalDays:
        formValue.totalDays !== null && formValue.totalDays !== ''
          ? Number(formValue.totalDays)
          : null,
      employeeId: formValue.employeeId || null,
      leaveTypeId: formValue.leaveTypeId || null,
      startDate: formValue.startDate || null,
      endDate: formValue.endDate || null,
    };

    let uploadedFileUrl: string | null = null;

    try {
      const attachFile = this.selectedFile();
      if (attachFile) {
        const uploadRes = await this.fileApi.upload(attachFile, FILE_SUB_FOLDERS.leaveRequests);
        if (!uploadRes.isSuccess || !uploadRes.result?.url) return;
        uploadedFileUrl = uploadRes.result.url;
        payload.fileAttach = uploadedFileUrl;
      }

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
      if (uploadedFileUrl) this.fileApi.delete(uploadedFileUrl).catch(() => {});
    } finally {
      this.isSaving.set(false);
    }
  }

  //#endregion
}
