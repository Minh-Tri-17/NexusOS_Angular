import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { BASE_CONSTANTS } from '../../../../../core/constants/base.constant';
import { FilterOperator, FilterType } from '../../../../../core/constants/filter.enum';
import { PagingRequest } from '../../../../../core/models/paging.model';
import { BaseService } from '../../../../../core/services/base.service';
import { Modal } from '../../../../../shared/components/modal/modal';
import {
  NOTIFICATION_SENT_STATUS_CONFIG,
  NOTIFICATION_SENT_STATUS_OPTIONS,
  NotificationSentStatus,
} from '../../data-access/notification-history.enum';
import { NotificationHistoryFacade } from '../../data-access/notification-history.facade';
import {
  NotificationHistoryFields,
  NotificationHistoryModel,
} from '../../data-access/notification-history.model';

@Component({
  selector: 'app-notification-history-modal',
  imports: [Modal, FormsModule, DatePipe, NgbCollapseModule],
  templateUrl: './notification-history-modal.html',
  styleUrl: './notification-history-modal.scss',
})
export class NotificationHistoryModal {
  private readonly facade = inject(NotificationHistoryFacade);
  private readonly baseService = inject(BaseService);

  //#region //@ PROPS

  readonly sentStatusOptions = NOTIFICATION_SENT_STATUS_OPTIONS;
  readonly sentStatusConfig = NOTIFICATION_SENT_STATUS_CONFIG;

  //#endregion

  //#region //@ STATE

  readonly mode = signal<'list' | 'detail'>('list');
  readonly selectedItem = signal<NotificationHistoryModel | null>(null);

  readonly items = signal<NotificationHistoryModel[]>([]);
  readonly totalRecord = signal(0);
  readonly pageCount = signal(0);
  readonly pageSize = signal(15);
  readonly isLoading = signal(false);

  readonly filterCollapsed = signal(true);
  readonly currentInput = signal('');
  readonly searchText = signal('');
  readonly filterStatus = signal('');
  readonly filterIsRead = signal<boolean | null>(null);

  readonly pageIndex = linkedSignal({
    source: () => ({
      search: this.searchText(),
      status: this.filterStatus(),
      isRead: this.filterIsRead(),
      pageSize: this.pageSize(),
    }),
    computation: () => 1,
  });

  readonly hasActiveFilters = computed(
    () => Boolean(this.filterStatus()) || this.filterIsRead() !== null,
  );

  //#endregion

  constructor() {
    effect(() => {
      if (this.mode() === 'list') {
        this.loadListData();
      }
    });
  }

  //#region //@ METHODS

  initDetail(item: NotificationHistoryModel) {
    this.selectedItem.set(item);
    this.mode.set('detail');
  }

  initList() {
    this.selectedItem.set(null);
    this.mode.set('list');
  }

  viewDetail(item: NotificationHistoryModel) {
    this.selectedItem.set(item);
    this.mode.set('detail');
  }

  backToList() {
    this.selectedItem.set(null);
    this.mode.set('list');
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
    this.filterStatus.set('');
    this.filterIsRead.set(null);
    this.pageIndex.set(1);
  }

  private buildFilter(): PagingRequest {
    const filter: PagingRequest = {
      allowPaging: true,
      pageIndex: this.pageIndex(),
      pageSize: this.pageSize(),
      filters: [
        {
          filterName: BASE_CONSTANTS.isDelete,
          filterValue: 'false',
          filterType: FilterType.boolean,
        },
      ],
    };

    const filterText = this.searchText().trim();
    const filterStatus = this.filterStatus().trim();
    const filterIsRead = this.filterIsRead();

    if (filterText) {
      filter.filters!.push({
        filterName: `${NotificationHistoryFields.notificationSubject},${NotificationHistoryFields.entityType}`,
        filterValue: filterText,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    if (filterStatus) {
      filter.filters!.push({
        filterName: NotificationHistoryFields.sentStatus,
        filterValue: filterStatus,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    if (filterIsRead !== null) {
      filter.filters!.push({
        filterName: NotificationHistoryFields.isRead,
        filterType: FilterType.boolean,
        filterOperator: filterIsRead ? FilterOperator.equal : FilterOperator.notEqual,
      });
    }

    return filter;
  }

  async loadListData() {
    this.isLoading.set(true);
    try {
      const [res] = await Promise.all([
        this.facade.getPaging(this.buildFilter()),
        this.baseService.delay(200),
      ]);
      this.items.set(res.result?.items || []);
      this.totalRecord.set(res.result?.totalRecord || 0);
      this.pageCount.set(res.result?.pageCount || 0);
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  getStatusBadgeClass(status?: string | null): string {
    return (
      this.sentStatusConfig[status ?? '']?.cssClass ??
      this.sentStatusConfig[NotificationSentStatus.Sent].cssClass
    );
  }

  handlePrevPage() {
    if (this.pageIndex() > 1) this.pageIndex.update((p) => p - 1);
  }

  handleNextPage() {
    if (this.pageIndex() < this.pageCount()) this.pageIndex.update((p) => p + 1);
  }

  //#endregion
}
