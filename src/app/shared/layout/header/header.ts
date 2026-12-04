import { DatePipe, isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  inject,
  NgZone,
  OnInit,
  PLATFORM_ID,
  signal,
  TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { NgbDropdownModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { auditTime, fromEvent } from 'rxjs';
import { BASE_CONSTANTS } from '../../../core/constants/base.constant';
import { FilterOperator, FilterType } from '../../../core/constants/filter.enum';
import { PagingRequest } from '../../../core/models/paging.model';
import { AuthService } from '../../../core/services/auth.service';
import { BaseService } from '../../../core/services/base.service';
import { ThemeService } from '../../../core/services/theme.service';
import { NotificationHistoryFacade } from '../../../features/system/notification-history/data-access/notification-history.facade';
import {
  NotificationHistoryFields,
  NotificationHistoryModel,
} from '../../../features/system/notification-history/data-access/notification-history.model';
import { Languages } from '../../components/languages/languages';

@Component({
  selector: 'app-header',
  imports: [NgbDropdownModule, Languages, TranslatePipe, RouterLink, DatePipe],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Header implements OnInit {
  private readonly router = inject(Router);
  private readonly modal = inject(NgbModal);
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly baseService = inject(BaseService);
  private readonly notificationHistoryFacade = inject(NotificationHistoryFacade);

  protected readonly themeService = inject(ThemeService);
  protected readonly authService = inject(AuthService);

  //#region //@ STATE

  readonly isScrolled = signal(false);
  readonly topbarSearchText = signal('');

  readonly dropdownNotifications = signal<NotificationHistoryModel[]>([]);
  readonly dropdownUnreadCount = signal(0);
  readonly isLoadingDropdown = signal(false);

  readonly pageSize = signal(20);
  readonly pageIndex = signal(1);
  readonly totalRecord = signal(0);
  readonly pageCount = signal(0);
  readonly notifications = signal<NotificationHistoryModel[]>([]);
  readonly currentInput = signal('');
  readonly searchText = signal('');
  readonly filterTab = signal<'all' | 'unread' | 'read'>('all');
  readonly isLoading = signal(false);

  readonly currentUser = this.authService.currentUser;
  readonly avatarUrl = this.authService.avatarUrl;

  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly modalUnreadCount = computed(
    () => this.notifications().filter((item) => !item.isRead).length,
  );
  readonly modalReadCount = computed(
    () => this.notifications().filter((item) => !!item.isRead).length,
  );
  readonly userInitials = computed(() => {
    const user = this.currentUser();
    if (!user) return 'U';
    const name = user.fullName || user.username || 'User';
    const words = name.trim().split(/\s+/);
    if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  });
  readonly displayName = computed(() => {
    const user = this.currentUser();
    return user?.fullName || user?.username || 'User';
  });
  readonly displayRole = computed(() => {
    const user = this.currentUser();
    return user?.roleName || 'Member';
  });

  //#endregion

  ngOnInit() {
    if (!this.isBrowser) return;

    this.ngZone.runOutsideAngular(() => {
      fromEvent(window, 'scroll', { passive: true })
        .pipe(
          //* auditTime() giới hạn số lượng giá trị tối đa được phát ra trong một khoảng thời gian nhất định, giúp giảm số lần xử lý
          auditTime(20),
          //* takeUntilDestroyed() tự động hủy đăng ký (unsubscribe) luồng Observable khi component bị hủy (destroy), tránh rò rỉ bộ nhớ (memory leak)
          takeUntilDestroyed(this.destroyRef),
        )
        //* subscribe() đăng ký nhận giá trị từ Observable, thực hiện hành động khi có giá trị mới
        .subscribe(() => {
          const scrolled = window.scrollY > 10;
          if (this.isScrolled() !== scrolled) {
            this.ngZone.run(() => {
              this.isScrolled.set(scrolled);
            });
          }
        });
    });

    if (window.scrollY > 10) this.isScrolled.set(true);

    this.loadDropdownNotifications();
  }

  //#region //@ HELPERS

  private buildFilter(options?: {
    pageIndex?: number;
    pageSize?: number;
    filterText?: string;
    filterTab?: 'all' | 'unread' | 'read';
  }): PagingRequest {
    const filter: PagingRequest = {
      allowPaging: true,
      pageIndex: options?.pageIndex ?? this.pageIndex(),
      pageSize: options?.pageSize ?? this.pageSize(),
    };

    const filterReceiverId = this.currentUser()?.userId?.trim();
    const filterText = (options?.filterText ?? '').trim();
    const filterTab = options?.filterTab ?? 'all';

    filter.filters = [];

    filter.filters.push({
      filterName: BASE_CONSTANTS.isDelete,
      filterValue: 'false',
      filterType: FilterType.boolean,
    });

    if (filterReceiverId) {
      filter.filters.push({
        filterName: NotificationHistoryFields.receiverId,
        filterValue: filterReceiverId,
        filterType: FilterType.guid,
        filterOperator: FilterOperator.contains,
      });
    }

    if (filterText) {
      filter.filters.push({
        filterName: `${NotificationHistoryFields.notificationSubject},${NotificationHistoryFields.notificationBody},${NotificationHistoryFields.entityType}`,
        filterValue: filterText,
        filterType: FilterType.string,
        filterOperator: FilterOperator.like,
      });
    }

    if (filterTab === 'unread') {
      filter.filters.push({
        filterName: NotificationHistoryFields.isRead,
        filterType: FilterType.boolean,
        filterOperator: FilterOperator.notEqual,
      });
    } else if (filterTab === 'read') {
      filter.filters.push({
        filterName: NotificationHistoryFields.isRead,
        filterType: FilterType.boolean,
        filterOperator: FilterOperator.equal,
      });
    }

    return filter;
  }

  getNotificationIcon(entityType?: string | null): string {
    const normalized = (entityType || '').toLowerCase();
    if (normalized.includes('employee') || normalized.includes('candidate')) return 'fa-user-plus';
    if (normalized.includes('leave')) return 'fa-calendar-check';
    if (normalized.includes('contract')) return 'fa-file-contract';
    if (normalized.includes('role') || normalized.includes('user')) return 'fa-shield-halved';
    return 'fa-bell';
  }

  getNotificationIconClass(entityType?: string | null): string {
    const normalized = (entityType || '').toLowerCase();
    if (normalized.includes('employee') || normalized.includes('candidate')) {
      return 'bg-primary-subtle text-primary';
    }
    if (normalized.includes('leave')) return 'bg-warning-subtle text-warning';
    if (normalized.includes('contract')) return 'bg-danger-subtle text-danger';
    if (normalized.includes('role') || normalized.includes('user')) {
      return 'bg-success-subtle text-success';
    }
    return 'bg-info-subtle text-info';
  }

  //#endregion

  //#region //@ METHODS

  async loadDropdownNotifications() {
    this.isLoadingDropdown.set(true);
    const listFilter = this.buildFilter({ pageIndex: 1, pageSize: 10 });
    const unreadCountFilter = this.buildFilter({
      pageIndex: 1,
      pageSize: 1,
      filterTab: 'unread',
    });

    try {
      const [listRes, unreadRes] = await Promise.all([
        this.notificationHistoryFacade.getPaging(listFilter),
        this.notificationHistoryFacade.getPaging(unreadCountFilter),
      ]);
      this.dropdownNotifications.set(listRes.result?.items || []);
      this.dropdownUnreadCount.set(unreadRes.result?.totalRecord || 0);
    } catch {
    } finally {
      this.isLoadingDropdown.set(false);
    }
  }

  async loadListData() {
    this.isLoading.set(true);
    const filter = this.buildFilter({
      pageIndex: this.pageIndex(),
      pageSize: this.pageSize(),
      filterText: this.searchText(),
      filterTab: this.filterTab(),
    });

    try {
      const [res] = await Promise.all([
        this.notificationHistoryFacade.getPaging(filter),
        this.baseService.delay(200),
      ]);
      this.notifications.set(res.result?.items || []);
      this.totalRecord.set(res.result?.totalRecord || 0);
      this.pageCount.set(res.result?.pageCount || 0);
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  openNotificationModal(content: TemplateRef<unknown>) {
    this.filterTab.set('all');
    this.currentInput.set('');
    this.searchText.set('');
    this.pageIndex.set(1);

    this.modal.open(content, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'custom-modal',
    });

    this.loadListData();
  }

  handleDropdownOpenChange(isOpen: boolean) {
    if (isOpen) {
      this.loadDropdownNotifications();
    }
  }

  async handleDropdownItemClick(item: NotificationHistoryModel) {
    if (item.isRead) return;
    try {
      await this.notificationHistoryFacade.update({
        ...item,
        isRead: true,
        readAt: new Date(),
      });
      await this.loadDropdownNotifications();
    } catch {}
  }

  async handleDropdownMarkAllAsRead() {
    const unreadItems = this.dropdownNotifications().filter((item) => !item.isRead);
    if (unreadItems.length === 0) return;

    this.isLoadingDropdown.set(true);
    try {
      await Promise.all(
        unreadItems.map((item) =>
          this.notificationHistoryFacade.update({
            ...item,
            isRead: true,
            readAt: new Date(),
          }),
        ),
      );
      await this.loadDropdownNotifications();
    } catch {
    } finally {
      this.isLoadingDropdown.set(false);
    }
  }

  handleFilterTabChange(tab: 'all' | 'unread' | 'read') {
    if (this.filterTab() === tab) return;
    this.filterTab.set(tab);
    this.pageIndex.set(1);
    this.loadListData();
  }

  handleSearch(value: string) {
    this.currentInput.set(value);
    this.searchText.set(value);
    this.pageIndex.set(1);
    this.loadListData();
  }

  handleInputChange(value: string) {
    this.currentInput.set(value);
    if (!value && this.searchText()) {
      this.searchText.set('');
      this.pageIndex.set(1);
      this.loadListData();
    }
  }

  handleClearSearch(input: HTMLInputElement) {
    input.value = '';
    this.currentInput.set('');
    if (this.searchText()) {
      this.searchText.set('');
      this.pageIndex.set(1);
      this.loadListData();
    }
  }

  handlePrevPage() {
    if (this.pageIndex() > 1) {
      this.pageIndex.update((p) => p - 1);
      this.loadListData();
    }
  }

  handleNextPage() {
    if (this.pageIndex() < this.pageCount()) {
      this.pageIndex.update((p) => p + 1);
      this.loadListData();
    }
  }

  async handleMarkAsRead(item: NotificationHistoryModel) {
    if (item.isRead) return;
    try {
      await this.notificationHistoryFacade.update({
        ...item,
        isRead: true,
        readAt: new Date(),
      });
      await Promise.all([this.loadListData(), this.loadDropdownNotifications()]);
    } catch {}
  }

  async handleMarkAllAsRead() {
    const unreadItems = this.notifications().filter((item) => !item.isRead);
    if (unreadItems.length === 0) return;

    this.isLoading.set(true);
    try {
      await Promise.all(
        unreadItems.map((item) =>
          this.notificationHistoryFacade.update({
            ...item,
            isRead: true,
            readAt: new Date(),
          }),
        ),
      );
      await Promise.all([this.loadListData(), this.loadDropdownNotifications()]);
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  async handleDeleteNotification(item: NotificationHistoryModel) {
    try {
      await this.notificationHistoryFacade.softDelete([item.id]);
      await Promise.all([this.loadListData(), this.loadDropdownNotifications()]);
    } catch {}
  }

  async handleDeleteReadNotifications() {
    const readIds = this.notifications()
      .filter((item) => !!item.isRead)
      .map((item) => item.id);
    if (readIds.length === 0) return;

    this.isLoading.set(true);
    try {
      await this.notificationHistoryFacade.softDelete(readIds);
      await Promise.all([this.loadListData(), this.loadDropdownNotifications()]);
    } catch {
    } finally {
      this.isLoading.set(false);
    }
  }

  handleClearTopbarSearch(input: HTMLInputElement) {
    input.value = '';
    this.topbarSearchText.set('');
  }

  handleToggleTheme() {
    this.themeService.toggleTheme();
  }

  handleToggleCollapsed() {
    this.themeService.toggleCollapsed();
  }

  async handleLogout() {
    this.authService.logout();

    await this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }

  //#endregion
}
