import { Component, computed, ElementRef, inject, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { NIL as NIL_GUID } from 'uuid';
import { GENDER_OPTIONS, Gender } from '../../../../core/constants/app.enum';
import { FILE_SUB_FOLDERS, FILE_UPLOAD_RULES } from '../../../../core/models/file.model';
import { PagingRequest } from '../../../../core/models/paging.model';
import { BaseService } from '../../../../core/services/base.service';
import { FileApiService } from '../../../../core/services/file-api.service';
import { Modal } from '../../../../shared/components/modal/modal';
import { SelectLoadingDirective } from '../../../../shared/directives/select-loading.directive';
import { AutoTrimDirective } from '../../../../shared/directives/auto-trim.directive';
import { UppercaseDirective } from '../../../../shared/directives/uppercase.directive';
import { NumberOnlyDirective } from '../../../../shared/directives/number-only.directive';
import { DepartmentFacade } from '../../../categories/department/data-access/department.facade';
import { DepartmentModel } from '../../../categories/department/data-access/department.model';
import { JobTitleFacade } from '../../../categories/job-title/data-access/job-title.facade';
import { JobTitleModel } from '../../../categories/job-title/data-access/job-title.model';
import { CountryFacade } from '../../../categories/country/data-access/country.facade';
import { CountryModel } from '../../../categories/country/data-access/country.model';
import { ProvinceFacade } from '../../../categories/province/data-access/province.facade';
import { ProvinceModel } from '../../../categories/province/data-access/province.model';
import { WardFacade } from '../../../categories/ward/data-access/ward.facade';
import { WardModel } from '../../../categories/ward/data-access/ward.model';
import {
  EducationLevel,
  EDUCATION_LEVEL_OPTIONS,
  EMPLOYMENT_STATUS_OPTIONS,
  EmploymentStatus,
} from '../../data-access/employee.enum';
import { EmployeeFacade } from '../../data-access/employee.facade';
import { EmployeeModel } from '../../data-access/employee.model';
import { UserModel } from '../../../system/users/data-access/user.model';

@Component({
  selector: 'app-employee-modal',
  imports: [
    Modal,
    ReactiveFormsModule,
    TranslatePipe,
    SelectLoadingDirective,
    AutoTrimDirective,
    UppercaseDirective,
    NumberOnlyDirective,
  ],
  templateUrl: './employee-modal.html',
  styleUrl: './employee-modal.scss',
})
export class EmployeeModal {
  private readonly baseService = inject(BaseService);
  private readonly fileApi = inject(FileApiService);
  private readonly facade = inject(EmployeeFacade);
  private readonly departmentFacade = inject(DepartmentFacade);
  private readonly jobTitleFacade = inject(JobTitleFacade);
  private readonly countryFacade = inject(CountryFacade);
  private readonly provinceFacade = inject(ProvinceFacade);
  private readonly wardFacade = inject(WardFacade);

  //#region //@ PROPS

  readonly saveSuccess = output<void>();
  readonly photoInput = viewChild<ElementRef<HTMLInputElement>>('photoInput');
  readonly imageAccept = FILE_UPLOAD_RULES.image.accept;
  readonly employmentStatuses = EMPLOYMENT_STATUS_OPTIONS;
  readonly genders = GENDER_OPTIONS;
  readonly educationLevels = EDUCATION_LEVEL_OPTIONS;

  //#endregion

  //#region //@ STATE

  readonly isSaving = signal(false);
  readonly isLoadingDepartment = signal(false);
  readonly isLoadingJobTitle = signal(false);
  readonly isLoadingCountry = signal(false);
  readonly isLoadingProvince = signal(false);
  readonly isLoadingWard = signal(false);
  readonly photoPreview = signal<string>('');
  readonly selectedPhotoFile = signal<File | null>(null);
  readonly departments = signal<DepartmentModel[]>([]);
  readonly jobTitles = signal<JobTitleModel[]>([]);
  readonly countries = signal<CountryModel[]>([]);
  readonly provinces = signal<ProvinceModel[]>([]);
  readonly wards = signal<WardModel[]>([]);

  readonly employeeForm = new FormGroup({
    id: new FormControl<string | null>(null),
    employeeCode: new FormControl<string | null>(null),
    employeeName: new FormControl<string | null>(null, {
      validators: [Validators.required],
    }),
    employmentStatus: new FormControl<EmploymentStatus | string>(EmploymentStatus.Active, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    photo: new FormControl<string | null>(null),
    hireDate: new FormControl<string | null>(null),
    terminationDate: new FormControl<string | null>(null),
    isMultiStore: new FormControl<boolean>(false, { nonNullable: true }),

    departmentId: new FormControl<string>('', { nonNullable: true }),
    jobTitleId: new FormControl<string>('', { nonNullable: true }),
    storeId: new FormControl<string | null>({ value: null, disabled: true }),
    countryId: new FormControl<string>('', { nonNullable: true }),
    provinceId: new FormControl<string>('', { nonNullable: true }),
    wardId: new FormControl<string>('', { nonNullable: true }),

    email: new FormControl<string | null>(null),
    phoneNumber: new FormControl<string | null>(null),
    emergencyContactName: new FormControl<string | null>(null),
    emergencyContactPhone: new FormControl<string | null>(null),

    dateOfBirth: new FormControl<string | null>(null),
    gender: new FormControl<Gender | string>(Gender.Male, { nonNullable: true }),
    educationLevel: new FormControl<EducationLevel | string>(EducationLevel.Bachelor, {
      nonNullable: true,
    }),
    address: new FormControl<string | null>(null),

    identityNumber: new FormControl<string | null>(null),
    taxCode: new FormControl<string | null>(null),
    socialInsuranceNumber: new FormControl<string | null>(null),
    healthInsuranceNumber: new FormControl<string | null>(null),

    bankAccountNumber: new FormControl<string | null>(null),
    bankName: new FormControl<string | null>(null),

    note: new FormControl<string | null>(null),
  });

  //* toSignal() chuyển đổi luồng thay đổi giá trị của form (Observable) sang Signal
  private readonly currentId = toSignal(this.employeeForm.controls.id.valueChanges, {
    initialValue: this.employeeForm.controls.id.value,
  });

  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly title = computed(() => (this.currentId() ? 'common.update' : 'common.create'));

  //#endregion

  //#region //@ HELPERS

  async loadComboboxData() {
    await Promise.allSettled([
      this.loadDepartments(),
      this.loadJobTitles(),
      this.loadCountries(),
      this.loadProvinces(),
      this.loadWards(),
    ]);
  }

  private async loadDepartments() {
    if (this.departments().length > 0) return;

    this.isLoadingDepartment.set(true);
    try {
      const filter = this.buildFilter();
      const res = await this.departmentFacade.getPaging(filter);
      this.departments.set(res.result?.items || []);
    } catch {
      this.departments.set([]);
    } finally {
      this.isLoadingDepartment.set(false);
    }
  }

  private async loadJobTitles() {
    if (this.jobTitles().length > 0) return;

    this.isLoadingJobTitle.set(true);
    try {
      const filter = this.buildFilter();
      const res = await this.jobTitleFacade.getPaging(filter);
      this.jobTitles.set(res.result?.items || []);
    } catch {
      this.jobTitles.set([]);
    } finally {
      this.isLoadingJobTitle.set(false);
    }
  }

  private async loadCountries() {
    if (this.countries().length > 0) return;

    this.isLoadingCountry.set(true);
    try {
      const filter = this.buildFilter();
      const res = await this.countryFacade.getPaging(filter);
      this.countries.set(res.result?.items || []);
    } catch {
      this.countries.set([]);
    } finally {
      this.isLoadingCountry.set(false);
    }
  }

  private async loadProvinces() {
    if (this.provinces().length > 0) return;

    this.isLoadingProvince.set(true);
    try {
      const filter = this.buildFilter();
      const res = await this.provinceFacade.getPaging(filter);
      this.provinces.set(res.result?.items || []);
    } catch {
      this.provinces.set([]);
    } finally {
      this.isLoadingProvince.set(false);
    }
  }

  private async loadWards() {
    if (this.wards().length > 0) return;

    this.isLoadingWard.set(true);
    try {
      const filter = this.buildFilter();
      const res = await this.wardFacade.getPaging(filter);
      this.wards.set(res.result?.items || []);
    } catch {
      this.wards.set([]);
    } finally {
      this.isLoadingWard.set(false);
    }
  }

  private buildFilter(): PagingRequest {
    const filter: PagingRequest = {
      allowPaging: false,
    };

    return filter;
  }

  //#endregion

  //#region //@ METHODS

  initCreateForm() {
    this.photoPreview.set('');
    this.selectedPhotoFile.set(null);
    this.baseService.resetFileInput(this.photoInput());
    this.employeeForm.reset({
      id: null,
      employeeCode: null,
      employeeName: null,
      employmentStatus: EmploymentStatus.Active,
      photo: null,
      hireDate: null,
      terminationDate: null,
      isMultiStore: false,
      departmentId: '',
      jobTitleId: '',
      storeId: null,
      countryId: '',
      provinceId: '',
      wardId: '',
      email: null,
      phoneNumber: null,
      emergencyContactName: null,
      emergencyContactPhone: null,
      dateOfBirth: null,
      gender: Gender.Male,
      educationLevel: EducationLevel.Bachelor,
      address: null,
      identityNumber: null,
      taxCode: null,
      socialInsuranceNumber: null,
      healthInsuranceNumber: null,
      bankAccountNumber: null,
      bankName: null,
      note: null,
    });
    this.loadComboboxData();
  }

  initUpdateForm(item: EmployeeModel) {
    this.photoPreview.set(item.photo || '');
    this.selectedPhotoFile.set(null);
    this.baseService.resetFileInput(this.photoInput());
    this.employeeForm.patchValue({
      id: item.id || null,
      employeeCode: item.employeeCode || null,
      employeeName: item.employeeName || null,
      photo: item.photo || null,
      email: item.email || null,
      phoneNumber: item.phoneNumber || null,
      emergencyContactName: item.emergencyContactName || null,
      emergencyContactPhone: item.emergencyContactPhone || null,
      gender: item.gender || '',
      educationLevel: item.educationLevel || '',
      address: item.address || null,
      identityNumber: item.identityNumber || null,
      taxCode: item.taxCode || null,
      socialInsuranceNumber: item.socialInsuranceNumber || null,
      healthInsuranceNumber: item.healthInsuranceNumber || null,
      bankAccountNumber: item.bankAccountNumber || null,
      bankName: item.bankName || null,
      note: item.note || null,
      departmentId: item.departmentId || '',
      jobTitleId: item.jobTitleId || '',
      storeId: item.storeId || null,
      countryId: item.countryId || '',
      provinceId: item.provinceId || '',
      wardId: item.wardId || '',
      employmentStatus: item.employmentStatus || '',
      dateOfBirth: this.baseService.formatDateForInput(item.dateOfBirth),
      hireDate: this.baseService.formatDateForInput(item.hireDate),
      terminationDate: this.baseService.formatDateForInput(item.terminationDate),
      isMultiStore: Boolean(item.isMultiStore),
    });
    this.loadComboboxData();
  }

  async onFileSelected(event: Event) {
    const file = this.baseService.getSelectedFile(event);
    if (!file) return;

    if (!this.fileApi.validateFile(file, 'image')) {
      this.baseService.resetFileInput(this.photoInput());
      return;
    }

    try {
      const base64 = await this.baseService.readFileAsDataUrl(file);
      this.selectedPhotoFile.set(file);
      this.photoPreview.set(base64);
    } catch {}
  }

  removePhoto(fileInput?: HTMLInputElement) {
    this.selectedPhotoFile.set(null);
    this.photoPreview.set('');
    this.baseService.clearFileField(
      this.employeeForm.controls.photo,
      fileInput ?? this.photoInput(),
    );
  }

  async handleSave() {
    if (this.isSaving()) return;

    if (this.employeeForm.invalid) {
      //* markAllAsTouched() đánh dấu tất cả các field đã được tương tác để hiển thị lỗi validation.
      this.employeeForm.markAllAsTouched();
      return;
    }

    this.isSaving.set(true);
    //* getRawValue() lấy toàn bộ giá trị của form, kể cả ô bị disabled
    const payload = this.employeeForm.getRawValue() as unknown as EmployeeModel;
    payload.departmentId = payload.departmentId || null;
    payload.jobTitleId = payload.jobTitleId || null;
    payload.countryId = payload.countryId || null;
    payload.provinceId = payload.provinceId || null;
    payload.wardId = payload.wardId || null;
    payload.gender = payload.gender || null;
    payload.educationLevel = payload.educationLevel || null;
    payload.dateOfBirth = payload.dateOfBirth || null;
    payload.hireDate = payload.hireDate || null;
    payload.terminationDate = payload.terminationDate || null;

    let uploadedPhotoUrl: string | null = null;

    try {
      const photoFile = this.selectedPhotoFile();
      if (photoFile) {
        const uploadRes = await this.fileApi.upload(photoFile, FILE_SUB_FOLDERS.employees);
        if (!uploadRes.isSuccess || !uploadRes.result?.url) return;
        uploadedPhotoUrl = uploadRes.result.url;
        payload.photo = uploadedPhotoUrl;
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
      if (uploadedPhotoUrl) this.fileApi.delete(uploadedPhotoUrl).catch(() => {});
    } finally {
      this.isSaving.set(false);
    }
  }

  //#endregion
}
