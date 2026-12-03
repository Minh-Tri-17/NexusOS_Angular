import { DatePipe } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { BASE_CONSTANTS } from '../../../../core/constants/base.constant';
import { FilterType } from '../../../../core/constants/filter.enum';
import { PERMISSIONS } from '../../../../core/constants/permission.constant';
import { PagingRequest } from '../../../../core/models/paging.model';
import { AuthService } from '../../../../core/services/auth.service';
import { BaseService } from '../../../../core/services/base.service';
import { MAIL_SENT_STATUS_CONFIG, MailSentStatus } from '../data-access/mail-history.enum';
import { MailHistoryFacade } from '../data-access/mail-history.facade';
import { MailHistoryModel } from '../data-access/mail-history.model';
import { MailHistoryModal } from './detail-modal/mail-history-modal';

@Component({
  selector: 'app-mail-history',
  imports: [DatePipe],
  templateUrl: './mail-history.html',
  styleUrl: './mail-history.scss',
})
export class MailHistory {
  private readonly facade = inject(MailHistoryFacade);
  private readonly modal = inject(NgbModal);
  private readonly baseService = inject(BaseService);
  protected readonly authService = inject(AuthService);
  protected readonly permissions = PERMISSIONS.mailHistory;

  //#region //@ STATE

  readonly histories = signal<MailHistoryModel[]>([]);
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

  handleOpenDetail(item: MailHistoryModel) {
    const modalRef = this.modal.open(MailHistoryModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.initDetail(item);
  }

  handleOpenFullList() {
    const modalRef = this.modal.open(MailHistoryModal, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });
    modalRef.componentInstance.initList();
  }

  getStatusBadgeClass(status?: string | null): string {
    return (
      MAIL_SENT_STATUS_CONFIG[status ?? '']?.cssClass ??
      MAIL_SENT_STATUS_CONFIG[MailSentStatus.Sent].cssClass
    );
  }

  getStatusIcon(status?: string | null): string {
    return (
      MAIL_SENT_STATUS_CONFIG[status ?? '']?.icon ??
      MAIL_SENT_STATUS_CONFIG[MailSentStatus.Sent].icon ??
      'fa-circle-check'
    );
  }

  //#endregion
}
