import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BASE_CONSTANTS } from '../../../../core/constants/base.constant';
import { FilterType } from '../../../../core/constants/filter.enum';
import { PERMISSIONS } from '../../../../core/constants/permission.constant';
import { PagingRequest } from '../../../../core/models/paging.model';
import { AuthService } from '../../../../core/services/auth.service';
import { BaseService } from '../../../../core/services/base.service';
import { NotificationHistoryFacade } from '../data-access/notification-history.facade';
import {
  NOTIFICATION_SENT_STATUS_CONFIG,
  NotificationSentStatus,
} from '../data-access/notification-history.enum';
import { NotificationHistoryModel } from '../data-access/notification-history.model';
import { NotificationHistoryModal } from './detail-modal/notification-history-modal';

@Component({
  selector: 'app-notification-history',
  imports: [DatePipe],
  templateUrl: './notification-history.html',
  styleUrl: './notification-history.scss',
})
export class NotificationHistory {
  private readonly facade = inject(NotificationHistoryFacade);
  private readonly modal = inject(NgbModal);
  private readonly baseService = inject(BaseService);
  protected readonly authService = inject(AuthService);
  protected readonly permissions = PERMISSIONS.notificationHistory;

  //#region //@ STATE

  readonly histories = signal<NotificationHistoryModel[]>([]);
  readonly totalRecord = signal(0);
  readonly isLoading = signal(false);

  //#endregion

  constructor() {
    effect(() => {
      this.loadRecentLogs();
    });
  }

  //#region //@ METHODS

  async loadRecentLogs() {
    this.isLoading.set(true);
    const filter: PagingRequest = {
      allowPaging: true,
      pageIndex: 1,
      pageSize: 5,
      filters: [
        {
          filterName: BASE_CONSTANTS.isDelete,
          filterValue: 'false',
          filterType: FilterType.boolean,
        },
      ],
    };

    try {
      const [res] = await Promise.all([this.facade.getPaging(filter), this.baseService.delay(200)]);
      this.histories.set(res.result?.items || []);
      this.totalRecord.set(res.result?.totalRecord || 0);
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  handleOpenDetail(item: NotificationHistoryModel) {
    const modalRef = this.modal.open(NotificationHistoryModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.initDetail(item);
  }

  handleOpenFullList() {
    const modalRef = this.modal.open(NotificationHistoryModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.initList();
  }

  getStatusBadgeClass(status?: string | null): string {
    return (
      NOTIFICATION_SENT_STATUS_CONFIG[status ?? '']?.cssClass ??
      NOTIFICATION_SENT_STATUS_CONFIG[NotificationSentStatus.Sent].cssClass
    );
  }

  getStatusIcon(status?: string | null): string {
    return (
      NOTIFICATION_SENT_STATUS_CONFIG[status ?? '']?.icon ??
      NOTIFICATION_SENT_STATUS_CONFIG[NotificationSentStatus.Sent].icon ??
      'fa-circle-check'
    );
  }

  //#endregion
}
