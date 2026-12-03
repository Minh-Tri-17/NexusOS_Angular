import { Component, computed, effect, inject, Injector, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbCollapseModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BASE_CONSTANTS } from '../../../../core/constants/base.constant';
import { FilterOperator, FilterType } from '../../../../core/constants/filter.enum';
import { PERMISSIONS } from '../../../../core/constants/permission.constant';
import { PagingRequest } from '../../../../core/models/paging.model';
import { AuthService } from '../../../../core/services/auth.service';
import { BaseService } from '../../../../core/services/base.service';
import { DialogService } from '../../../../shared/components/dialog/dialog.service';
import { Export } from '../../../../shared/components/export/export';
import { Import } from '../../../../shared/components/import/import';
import {
  EXPORT_MODAL_CONTEXT,
  IMPORT_MODAL_CONTEXT,
} from '../../../../shared/components/modal/modal-context';
import { Pagination } from '../../../../shared/components/pagination/pagination';
import { NotificationTemplateFacade } from '../data-access/notification-template.facade';
import {
  NotificationTemplateFields,
  NotificationTemplateModel,
} from '../data-access/notification-template.model';
import { NotificationTemplateModal } from './editor-modal/notification-template-modal';

@Component({
  selector: 'app-notification-template',
  imports: [FormsModule, NgbCollapseModule, Pagination],
  templateUrl: './notification-template.html',
  styleUrl: './notification-template.scss',
})
export class NotificationTemplate {
  private readonly facade = inject(NotificationTemplateFacade);
  private readonly modal = inject(NgbModal);
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(DialogService);
  private readonly baseService = inject(BaseService);
  protected readonly authService = inject(AuthService);
  protected readonly permissions = PERMISSIONS.notificationTemplate;

  //#region //@ STATE

  readonly pageSize = signal(20);
  readonly fromRecord = signal(0);
  readonly toRecord = signal(0);
  readonly recordRange = signal('');
  readonly totalRecord = signal(0);
  readonly pageCount = signal(0);
  readonly templates = signal<NotificationTemplateModel[]>([]);
  readonly selectedIds = signal<Set<string>>(new Set());
  readonly isLoading = signal(false);

  readonly filterCollapsed = signal(true);
  readonly currentInput = signal('');
  readonly searchText = signal('');
  readonly filterCode = signal('');
  readonly filterSubject = signal('');
  readonly filterIsDelete = signal(false);

  readonly pageIndex = linkedSignal({
    source: () => ({
      search: this.searchText(),
      code: this.filterCode(),
      subject: this.filterSubject(),
      isDelete: this.filterIsDelete(),
      pageSize: this.pageSize(),
    }),
    computation: () => 1,
  });

  readonly hasActiveFilters = computed(() =>
    Boolean(this.filterCode() || this.filterSubject() || this.filterIsDelete()),
  );

  readonly selectedCount = computed(() => this.selectedIds().size);

  //#endregion

  constructor() {
    effect(() => {
      this.loadListData();
    });
  }

  //#region //@ HELPERS

  private buildFilter(): PagingRequest {
    const filter: PagingRequest = {
      allowPaging: true,
      pageIndex: this.pageIndex(),
      pageSize: this.pageSize(),
      filters: [],
    };

    const filterIsDeleted = this.filterIsDelete();
    const filterText = this.searchText().trim();
    const filterCode = this.filterCode().trim();
    const filterSubject = this.filterSubject().trim();

    filter.filters!.push({
      filterName: BASE_CONSTANTS.isDelete,
      filterValue: filterIsDeleted.toString(),
      filterType: FilterType.boolean,
    });

    if (filterText) {
      filter.filters!.push({
        filterName: `${NotificationTemplateFields.notificationTemplateCode},${NotificationTemplateFields.notificationTemplateName},${NotificationTemplateFields.notificationTemplateSubject}`,
        filterValue: filterText,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    if (filterCode) {
      filter.filters!.push({
        filterName: NotificationTemplateFields.notificationTemplateCode,
        filterValue: filterCode,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    if (filterSubject) {
      filter.filters!.push({
        filterName: NotificationTemplateFields.notificationTemplateSubject,
        filterValue: filterSubject,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    return filter;
  }

  //#endregion

  //#region //@ METHODS

  async loadListData() {
    this.isLoading.set(true);
    const filter = this.buildFilter();

    try {
      const [res] = await Promise.all([this.facade.getPaging(filter), this.baseService.delay(200)]);
      this.templates.set(res.result?.items || []);
      this.totalRecord.set(res.result?.totalRecord || 0);
      this.recordRange.set(res.result?.recordRange || '');
      this.fromRecord.set(res.result?.fromRecord || 0);
      this.toRecord.set(res.result?.toRecord || 0);
      this.pageCount.set(res.result?.pageCount || 0);
      this.selectedIds.set(new Set());
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  handleSearch(value: string) {
    this.currentInput.set(value);
    this.searchText.set(value);
  }

  handleInputChange(value: string) {
    this.currentInput.set(value);
    if (!value) this.searchText.set('');
  }

  handleClearSearch(input: HTMLInputElement) {
    input.value = '';
    this.currentInput.set('');
    this.searchText.set('');
  }

  clearFilters() {
    this.currentInput.set('');
    this.searchText.set('');
    this.filterCode.set('');
    this.filterSubject.set('');
    this.filterIsDelete.set(false);
    this.pageIndex.set(1);
  }

  isSelected(id: string): boolean {
    return this.selectedIds().has(id);
  }

  handleToggleSelect(id: string) {
    this.selectedIds.update((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  getSelectedItem(): NotificationTemplateModel | null {
    const idsArray = Array.from(this.selectedIds());
    if (idsArray.length !== 1) return null;
    return this.templates().find((item) => item.id === idsArray[0]) ?? null;
  }

  handleOpenCreate() {
    const modalRef = this.modal.open(NotificationTemplateModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.saveSuccess.subscribe(() => this.loadListData());
    modalRef.componentInstance.initCreateForm();
  }

  handleOpenUpdate(item?: NotificationTemplateModel) {
    const target = item ?? this.getSelectedItem();
    if (!target) return;

    const modalRef = this.modal.open(NotificationTemplateModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.saveSuccess.subscribe(() => this.loadListData());
    modalRef.componentInstance.initUpdateForm(target);
  }

  async handleDeleteSelected() {
    const idsArray = Array.from(this.selectedIds());
    if (idsArray.length === 0) return;

    const confirmed = await this.dialogService.confirm({
      title: 'common.confirmDelete',
      message:
        idsArray.length === 1 ? 'common.messageConfirmDelete' : 'common.messageConfirmDeleteMany',
      messageParams: { count: idsArray.length },
      type: 'danger',
      confirmText: 'common.confirm',
      cancelText: 'common.cancel',
    });

    if (!confirmed) return;

    try {
      if (!this.filterIsDelete()) await this.facade.softDelete(idsArray);
      else await this.facade.hardDelete(idsArray);

      await this.loadListData();
    } catch {}
  }

  exportFn = (filter: PagingRequest): Promise<Blob> => this.facade.export(filter);

  importFn = (file: File): Promise<any> => this.facade.import(file);

  openImportModal() {
    const modalRef = this.modal.open(Import, {
      size: 'lg',
      centered: true,
      windowClass: 'custom-modal',
      injector: Injector.create({
        parent: this.injector,
        providers: [{ provide: IMPORT_MODAL_CONTEXT, useValue: { importFn: this.importFn } }],
      }),
    });
    modalRef.componentInstance.importSuccess.subscribe(() => this.loadListData());
  }

  openExportModal() {
    this.modal.open(Export, {
      size: 'lg',
      centered: true,
      windowClass: 'custom-modal',
      injector: Injector.create({
        parent: this.injector,
        providers: [
          {
            provide: EXPORT_MODAL_CONTEXT,
            useValue: {
              exportFn: this.exportFn,
              currentFilter: this.buildFilter(),
              totalRecord: this.totalRecord(),
              fromRecord: this.fromRecord(),
              toRecord: this.toRecord(),
              selectedIds: this.selectedIds(),
              fileName: 'notification-templates',
            },
          },
        ],
      }),
    });
  }

  //#endregion
}
