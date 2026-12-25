import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  DOCUMENT,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PERMISSIONS } from '../../../../core/constants/permission.constant';
import { FILE_SUB_FOLDERS, FILE_UPLOAD_RULES } from '../../../../core/models/file.model';
import { AuthService } from '../../../../core/services/auth.service';
import { BaseService } from '../../../../core/services/base.service';
import { BrandingService } from '../../../../core/services/branding.service';
import { FileApiService } from '../../../../core/services/file-api.service';
import { DialogService } from '../../../../shared/components/dialog/dialog.service';
import { showToast } from '../../../../shared/components/toast/toast.util';
import { EmployeeFacade } from '../../../employee/data-access/employee.facade';
import { EmployeeModel } from '../../../employee/data-access/employee.model';
import { MailHistory } from '../../mail-history/ui/mail-history';
import { MailTemplate } from '../../mail-template/ui/mail-template';
import { NotificationHistory } from '../../notification-history/ui/notification-history';
import { NotificationTemplate } from '../../notification-template/ui/notification-template';
import {
  SYSTEM_HEALTH_STATUS_CONFIG,
  SystemHealthStatusConfig,
  SystemSettingGroup,
  SystemSettingKey,
  SystemSettingValueType,
} from '../data-access/system-setting.enum';
import { SystemSettingFacade } from '../data-access/system-setting.facade';
import {
  SystemHealthModel,
  SystemSettingBatchItemModel,
  SystemSettingChangeLogModel,
} from '../data-access/system-setting.model';

export type SettingsTab = 'general' | 'security' | 'notifications' | 'status';

@Component({
  selector: 'app-settings',
  imports: [
    FormsModule,
    DatePipe,
    TranslatePipe,
    NotificationTemplate,
    NotificationHistory,
    MailTemplate,
    MailHistory,
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly facade = inject(SystemSettingFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly document = inject(DOCUMENT);
  private readonly employeeFacade = inject(EmployeeFacade);
  private readonly fileApi = inject(FileApiService);
  protected readonly baseService = inject(BaseService);
  private readonly brandingService = inject(BrandingService);
  private readonly dialogService = inject(DialogService);
  protected readonly authService = inject(AuthService);
  protected readonly allPermissions = PERMISSIONS;
  protected readonly permissions = PERMISSIONS.systemSetting;

  //#region //@ PROPS

  readonly logoInput = viewChild<ElementRef<HTMLInputElement>>('logoInput');
  readonly imageAccept = FILE_UPLOAD_RULES.image.accept;
  readonly avatarUrl = this.authService.avatarUrl;

  readonly activeSessions = [
    {
      browser: 'Chrome on Windows 11',
      icon: 'fa-brands fa-chrome text-success',
      ip: '14.161.42.109 (Hanoi, VN)',
      lastActive: 'Just now',
      status: 'Current Session',
      badgeClass: 'badge-green',
    },
    {
      browser: 'Safari on macOS Sonoma',
      icon: 'fa-brands fa-apple text-dark',
      ip: '113.190.22.15 (HCM City, VN)',
      lastActive: '2 hours ago',
      status: 'Active',
      badgeClass: 'badge-slate',
    },
  ];

  //#endregion

  //#region //@ STATE

  readonly activeTab = signal<SettingsTab>('general');
  readonly canUpdate = computed(() => this.authService.hasPermission(this.permissions.update));
  readonly canUpdateAdminProfile = computed(
    () =>
      Boolean(this.adminEmployee()) &&
      this.authService.hasPermission(this.allPermissions.employee.update),
  );

  readonly isLoadingSettings = signal(false);
  readonly isSavingGeneral = signal(false);
  readonly isSavingOrg = signal(false);
  readonly isUploadingLogo = signal(false);
  readonly isLoadingAdminProfile = signal(false);
  readonly isSavingAdminProfile = signal(false);
  readonly isSavingSecurity = signal(false);
  readonly isSavingNotifications = signal(false);
  readonly isResetting = signal(false);
  readonly isDeactivatingPortal = signal(false);
  readonly isLoadingHealth = signal(false);
  readonly isLoadingChanges = signal(false);

  // Tab 1: General & Organization
  readonly maintenanceMode = signal(false);
  readonly selfServicePortal = signal(false);
  readonly payrollLock = signal(false);
  readonly autoBackups = signal(false);
  readonly dateFormat = signal('');
  readonly workWeek = signal('');

  readonly orgLogoUrl = signal('');
  readonly orgName = signal('');
  readonly industrySector = signal('');
  readonly companySize = signal('');
  readonly timezone = signal('');
  readonly baseCurrency = signal('');
  readonly defaultLanguage = signal('');

  // Tab 1: Admin Profile (loaded from Employee/GetOne via JWT OwnerID)
  readonly adminEmployee = signal<EmployeeModel | null>(null);
  readonly adminFullName = signal('');
  readonly adminEmployeeId = signal('');
  readonly adminEmail = signal('');
  readonly adminPhone = signal('');
  readonly adminDepartment = signal('');
  readonly adminJobTitle = signal('');
  readonly adminOfficeLocation = signal('');
  readonly adminEmploymentType = signal('');

  // Tab 2: Security
  readonly require2FA = signal(false);
  readonly sessionTimeout = signal('');
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly confirmPassword = signal('');
  readonly showCurrentPassword = signal(false);
  readonly showNewPassword = signal(false);
  readonly showConfirmPassword = signal(false);

  // Tab 3: Notifications
  readonly emailNotifications = signal(false);
  readonly pushNotifications = signal(false);
  readonly smsBroadcasts = signal(false);

  // Tab 4: System Status & Audit
  readonly systemHealth = signal<SystemHealthModel | null>(null);
  readonly recentChanges = signal<SystemSettingChangeLogModel[]>([]);

  private hasLoadedStatus = false;

  //#endregion

  constructor() {
    void this.loadSettings();
    void this.loadAdminProfile();

    this.route.fragment.pipe(takeUntilDestroyed()).subscribe((fragment) => {
      if (fragment === 'profile') {
        this.activeTab.set('general');

        setTimeout(() => {
          const el = this.document.getElementById('profile');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 80);
      }
    });
  }

  //#region //@ HELPERS

  private getBool(map: Map<string, string>, key: string): boolean {
    return map.get(key.toLowerCase())?.trim().toLowerCase() === 'true';
  }

  private getStr(map: Map<string, string>, key: string): string {
    return map.get(key.toLowerCase()) ?? '';
  }

  private getHealthConfig(status?: string | null): SystemHealthStatusConfig {
    return SYSTEM_HEALTH_STATUS_CONFIG[status ?? ''] ?? SYSTEM_HEALTH_STATUS_CONFIG['default'];
  }

  getHealthBadgeClass(status?: string | null): string {
    return this.getHealthConfig(status).cssClass;
  }

  getHealthIconClass(status?: string | null): string {
    return this.getHealthConfig(status).iconColorClass;
  }

  getPulseDotClass(status?: string | null): string {
    return this.getHealthConfig(status).pulseClass;
  }

  getHealthStatusLabel(status?: string | null): string {
    return this.getHealthConfig(status).label;
  }

  getOverallStatusLabel(status?: string | null): string {
    if (!status) return SYSTEM_HEALTH_STATUS_CONFIG['default'].overallLabel;
    return SYSTEM_HEALTH_STATUS_CONFIG[status]?.overallLabel ?? status;
  }

  formatRelativeTime(value?: Date | string | null): string {
    if (!value) return 'Recently';

    const normalized =
      typeof value === 'string' &&
      /^\d{4}-\d{2}-\d{2}T/.test(value) &&
      !/[Z+-]\d{2}:?\d{2}$|Z$/i.test(value)
        ? `${value}Z`
        : value;

    const date = new Date(normalized);
    if (isNaN(date.getTime())) return 'Recently';

    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSeconds < 60) return 'Just now';

    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays <= 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }

  formatChangeValue(value?: string | null): string {
    if (value === null || value === undefined || value.trim() === '') return 'Cleared';
    const trimmed = value.trim();
    const lower = trimmed.toLowerCase();
    if (lower === 'true') return 'Enabled';
    if (lower === 'false') return 'Disabled';
    return trimmed;
  }

  //#endregion

  //#region //@ METHODS

  async loadSettings(): Promise<void> {
    this.isLoadingSettings.set(true);
    try {
      const res = await this.facade.getAllSettings();
      const map = new Map<string, string>();
      for (const item of res?.result ?? []) {
        const key = item.settingKey?.trim().toLowerCase();
        if (key) map.set(key, item.settingValue ?? '');
      }

      // General
      this.maintenanceMode.set(this.getBool(map, SystemSettingKey.MaintenanceMode));
      this.selfServicePortal.set(this.getBool(map, SystemSettingKey.SelfServicePortal));
      this.payrollLock.set(this.getBool(map, SystemSettingKey.PayrollLock));
      this.autoBackups.set(this.getBool(map, SystemSettingKey.AutoBackups));
      this.dateFormat.set(this.getStr(map, SystemSettingKey.DateFormat));
      this.workWeek.set(this.getStr(map, SystemSettingKey.WorkWeek));

      // Organization
      this.orgLogoUrl.set(this.getStr(map, SystemSettingKey.OrgLogoUrl));
      this.orgName.set(this.getStr(map, SystemSettingKey.OrgName));
      this.industrySector.set(this.getStr(map, SystemSettingKey.IndustrySector));
      this.companySize.set(this.getStr(map, SystemSettingKey.CompanySize));
      this.timezone.set(this.getStr(map, SystemSettingKey.Timezone));
      this.baseCurrency.set(this.getStr(map, SystemSettingKey.BaseCurrency));
      this.defaultLanguage.set(this.getStr(map, SystemSettingKey.DefaultLanguage));

      // Security
      this.require2FA.set(this.getBool(map, SystemSettingKey.Require2FA));
      this.sessionTimeout.set(this.getStr(map, SystemSettingKey.SessionTimeout));

      // Notifications
      this.emailNotifications.set(this.getBool(map, SystemSettingKey.EmailNotifications));
      this.pushNotifications.set(this.getBool(map, SystemSettingKey.PushNotifications));
      this.smsBroadcasts.set(this.getBool(map, SystemSettingKey.SmsBroadcasts));
    } catch {
    } finally {
      this.isLoadingSettings.set(false);
    }
  }

  async loadStatusData(): Promise<void> {
    await Promise.all([this.loadSystemHealth(), this.loadRecentChanges()]);
  }

  async loadSystemHealth(): Promise<void> {
    if (this.isLoadingHealth()) return;
    this.isLoadingHealth.set(true);
    try {
      const res = await this.facade.getSystemHealth();
      if (res?.isSuccess && res.result) this.systemHealth.set(res.result);
    } catch {
    } finally {
      this.isLoadingHealth.set(false);
    }
  }

  async loadRecentChanges(top = 10): Promise<void> {
    if (this.isLoadingChanges()) return;
    this.isLoadingChanges.set(true);
    try {
      const res = await this.facade.getRecentChanges(top);
      if (res?.isSuccess) {
        this.recentChanges.set(res.result ?? []);
      }
    } catch {
    } finally {
      this.isLoadingChanges.set(false);
    }
  }

  async loadAdminProfile(): Promise<void> {
    const currentUser = this.authService.currentUser();
    const ownerId = currentUser?.ownerId?.trim();

    if (!ownerId || !this.authService.hasPermission(this.allPermissions.employee.view)) {
      this.adminFullName.set(currentUser?.fullName || '');
      return;
    }

    this.isLoadingAdminProfile.set(true);
    try {
      const res = await this.employeeFacade.getById(ownerId);
      if (!res?.isSuccess || !res.result) return;

      const emp = res.result;
      this.adminEmployee.set(emp);
      this.adminFullName.set(emp.employeeName ?? '');
      this.adminEmployeeId.set(emp.employeeCode ?? '');
      this.adminEmail.set(emp.email ?? '');
      this.adminPhone.set(emp.phoneNumber ?? '');
      this.adminDepartment.set(emp.departmentName ?? '');
      this.adminJobTitle.set(emp.jobTitleName ?? '');
      this.adminOfficeLocation.set(
        [emp.address, emp.wardName, emp.provinceName, emp.countryName].filter(Boolean).join(', '),
      );
      this.adminEmploymentType.set(emp.contractTypeName || emp.employmentStatus || '');
    } catch {
    } finally {
      this.isLoadingAdminProfile.set(false);
    }
  }

  setActiveTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
    if (tab === 'status' && !this.hasLoadedStatus) {
      this.hasLoadedStatus = true;
      void this.loadStatusData();
    }
  }

  async handleSaveGeneral(): Promise<void> {
    if (!this.canUpdate() || this.isSavingGeneral()) return;

    const items: SystemSettingBatchItemModel[] = [
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.MaintenanceMode,
        settingValue: String(this.maintenanceMode()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Maintenance Mode',
      },
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.SelfServicePortal,
        settingValue: String(this.selfServicePortal()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Self-Service Portal',
      },
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.PayrollLock,
        settingValue: String(this.payrollLock()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Payroll Lock',
      },
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.AutoBackups,
        settingValue: String(this.autoBackups()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Auto Backups',
      },
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.DateFormat,
        settingValue: this.dateFormat(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Date Display Format',
      },
      {
        settingGroup: SystemSettingGroup.General,
        settingKey: SystemSettingKey.WorkWeek,
        settingValue: this.workWeek(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Standard Work Week',
      },
    ];

    this.isSavingGeneral.set(true);
    try {
      const res = await this.facade.saveBatch(items);
      if (res?.isSuccess && this.hasLoadedStatus) void this.loadRecentChanges();
    } catch {
    } finally {
      this.isSavingGeneral.set(false);
    }
  }

  async handleSaveOrganization(): Promise<void> {
    if (!this.canUpdate() || this.isSavingOrg()) return;

    const trimmedOrgName = this.orgName().trim();
    if (!trimmedOrgName) {
      showToast({
        title: 'Organization Profile',
        message: 'Organization Name is required.',
        type: 'warning',
      });
      return;
    }

    this.orgName.set(trimmedOrgName);

    const items: SystemSettingBatchItemModel[] = [
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.OrgLogoUrl,
        settingValue: this.orgLogoUrl(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Organization Logo URL',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.OrgName,
        settingValue: trimmedOrgName,
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Organization Name',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.IndustrySector,
        settingValue: this.industrySector().trim(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Industry Sector',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.CompanySize,
        settingValue: this.companySize(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Company Size',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.Timezone,
        settingValue: this.timezone(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Timezone',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.BaseCurrency,
        settingValue: this.baseCurrency(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Base Currency',
      },
      {
        settingGroup: SystemSettingGroup.Organization,
        settingKey: SystemSettingKey.DefaultLanguage,
        settingValue: this.defaultLanguage(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Default Language',
      },
    ];

    this.isSavingOrg.set(true);
    try {
      const res = await this.facade.saveBatch(items);
      if (res?.isSuccess) {
        this.brandingService.updateBranding({
          orgName: trimmedOrgName,
          orgLogoUrl: this.orgLogoUrl(),
          industrySector: this.industrySector().trim(),
        });
        if (this.hasLoadedStatus) void this.loadRecentChanges();
      }
    } catch {
    } finally {
      this.isSavingOrg.set(false);
    }
  }

  triggerLogoUpload(): void {
    if (!this.canUpdate() || this.isUploadingLogo()) return;
    this.logoInput()?.nativeElement.click();
  }

  async handleLogoSelected(event: Event): Promise<void> {
    if (!this.canUpdate() || this.isUploadingLogo()) return;

    const file = this.baseService.getSelectedFile(event);
    if (!file) return;

    if (!this.fileApi.validateFile(file, 'image')) {
      this.baseService.resetFileInput(this.logoInput());
      return;
    }

    const previousLogoUrl = this.orgLogoUrl();
    let uploadedLogoUrl: string | null = null;

    this.isUploadingLogo.set(true);
    try {
      const uploadRes = await this.fileApi.upload(file, FILE_SUB_FOLDERS.common);
      if (!uploadRes?.isSuccess || !uploadRes.result?.url) return;

      uploadedLogoUrl = uploadRes.result.url;

      const saveRes = await this.facade.saveBatch([
        {
          settingGroup: SystemSettingGroup.Organization,
          settingKey: SystemSettingKey.OrgLogoUrl,
          settingValue: uploadedLogoUrl,
          valueType: SystemSettingValueType.String,
          systemSettingName: 'Organization Logo URL',
        },
      ]);

      if (!saveRes?.isSuccess) {
        this.fileApi.delete(uploadedLogoUrl).catch(() => {});
        return;
      }

      if (
        previousLogoUrl &&
        previousLogoUrl.startsWith('/uploads/') &&
        previousLogoUrl !== uploadedLogoUrl
      )
        this.fileApi.delete(previousLogoUrl).catch(() => {});

      this.orgLogoUrl.set(uploadedLogoUrl);
      this.brandingService.updateBranding({ orgLogoUrl: uploadedLogoUrl });
      if (this.hasLoadedStatus) void this.loadRecentChanges();
    } catch {
      if (uploadedLogoUrl) this.fileApi.delete(uploadedLogoUrl).catch(() => {});
    } finally {
      this.baseService.resetFileInput(this.logoInput());
      this.isUploadingLogo.set(false);
    }
  }

  async handleRemoveLogo(): Promise<void> {
    const previousLogoUrl = this.orgLogoUrl();
    if (!this.canUpdate() || this.isUploadingLogo() || !previousLogoUrl) return;

    this.isUploadingLogo.set(true);
    try {
      const saveRes = await this.facade.saveBatch([
        {
          settingGroup: SystemSettingGroup.Organization,
          settingKey: SystemSettingKey.OrgLogoUrl,
          settingValue: '',
          valueType: SystemSettingValueType.String,
          systemSettingName: 'Organization Logo URL',
        },
      ]);

      if (!saveRes?.isSuccess) return;

      if (previousLogoUrl.startsWith('/uploads/'))
        this.fileApi.delete(previousLogoUrl).catch(() => {});

      this.orgLogoUrl.set('');
      this.brandingService.updateBranding({ orgLogoUrl: '' });
      if (this.hasLoadedStatus) void this.loadRecentChanges();
    } catch {
    } finally {
      this.baseService.resetFileInput(this.logoInput());
      this.isUploadingLogo.set(false);
    }
  }

  async handleSaveSecurity(): Promise<void> {
    if (!this.canUpdate() || this.isSavingSecurity()) return;

    const items: SystemSettingBatchItemModel[] = [
      {
        settingGroup: SystemSettingGroup.Security,
        settingKey: SystemSettingKey.Require2FA,
        settingValue: String(this.require2FA()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Multi-Factor Auth (2FA)',
      },
      {
        settingGroup: SystemSettingGroup.Security,
        settingKey: SystemSettingKey.SessionTimeout,
        settingValue: this.sessionTimeout(),
        valueType: SystemSettingValueType.String,
        systemSettingName: 'Session Timeout',
      },
    ];

    this.isSavingSecurity.set(true);
    try {
      const res = await this.facade.saveBatch(items);
      if (res?.isSuccess && this.hasLoadedStatus) void this.loadRecentChanges();
    } catch {
    } finally {
      this.isSavingSecurity.set(false);
    }
  }

  async handleSaveNotifications(): Promise<void> {
    if (!this.canUpdate() || this.isSavingNotifications()) return;

    const items: SystemSettingBatchItemModel[] = [
      {
        settingGroup: SystemSettingGroup.Notifications,
        settingKey: SystemSettingKey.EmailNotifications,
        settingValue: String(this.emailNotifications()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Email Notifications',
      },
      {
        settingGroup: SystemSettingGroup.Notifications,
        settingKey: SystemSettingKey.PushNotifications,
        settingValue: String(this.pushNotifications()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'Push Notifications',
      },
      {
        settingGroup: SystemSettingGroup.Notifications,
        settingKey: SystemSettingKey.SmsBroadcasts,
        settingValue: String(this.smsBroadcasts()),
        valueType: SystemSettingValueType.Boolean,
        systemSettingName: 'SMS Broadcasts',
      },
    ];

    this.isSavingNotifications.set(true);
    try {
      const res = await this.facade.saveBatch(items);
      if (res?.isSuccess && this.hasLoadedStatus) void this.loadRecentChanges();
    } catch {
    } finally {
      this.isSavingNotifications.set(false);
    }
  }

  async handleResetDefaults(): Promise<void> {
    if (!this.canUpdate() || this.isResetting()) return;

    const confirmed = await this.dialogService.confirm({
      title: 'Reset System Settings',
      message:
        'Are you sure you want to restore all system configurations and preferences to default values?',
      confirmText: 'Reset Defaults',
      cancelText: 'Cancel',
      type: 'danger',
    });

    if (!confirmed) return;

    this.isResetting.set(true);
    try {
      const res = await this.facade.resetDefaults();
      if (res?.isSuccess) {
        await this.loadSettings();
        void this.brandingService.loadBranding(true);
        if (this.hasLoadedStatus) void this.loadRecentChanges();
      }
    } catch {
    } finally {
      this.isResetting.set(false);
    }
  }

  async handleDeactivatePortal(): Promise<void> {
    if (!this.canUpdate() || this.isDeactivatingPortal() || !this.selfServicePortal()) return;

    const confirmed = await this.dialogService.confirm({
      title: 'Deactivate Employee Portal',
      message: 'Temporarily disable self-service access for all non-admin users?',
      confirmText: 'Deactivate Portal',
      cancelText: 'Cancel',
      type: 'warning',
    });

    if (!confirmed) return;

    this.isDeactivatingPortal.set(true);
    try {
      const res = await this.facade.saveBatch([
        {
          settingGroup: SystemSettingGroup.General,
          settingKey: SystemSettingKey.SelfServicePortal,
          settingValue: 'false',
          valueType: SystemSettingValueType.Boolean,
          systemSettingName: 'Self-Service Portal',
        },
      ]);

      if (res?.isSuccess) {
        this.selfServicePortal.set(false);
        if (this.hasLoadedStatus) void this.loadRecentChanges();
      }
    } catch {
    } finally {
      this.isDeactivatingPortal.set(false);
    }
  }

  async handleSaveAdminProfile(): Promise<void> {
    const currentEmployee = this.adminEmployee();
    if (!currentEmployee || !this.canUpdateAdminProfile() || this.isSavingAdminProfile()) return;

    const trimmedName = this.adminFullName().trim();
    if (!trimmedName) {
      showToast({
        title: 'Admin Profile',
        message: 'Full Name is required.',
        type: 'warning',
      });
      return;
    }

    this.adminFullName.set(trimmedName);

    const payload: EmployeeModel = {
      ...currentEmployee,
      employeeName: trimmedName,
      email: this.adminEmail().trim() || null,
      phoneNumber: this.adminPhone().trim() || null,
    };

    this.isSavingAdminProfile.set(true);
    try {
      const res = await this.employeeFacade.update(payload);
      if (res?.isSuccess) this.adminEmployee.set(payload);
    } catch {
    } finally {
      this.isSavingAdminProfile.set(false);
    }
  }

  // Out-of-scope demo handler preserved for Update Password

  handleUpdatePassword(): void {
    if (!this.currentPassword() || !this.newPassword() || !this.confirmPassword()) {
      showToast({
        title: 'Security',
        message: 'Please fill in all required password fields.',
        type: 'warning',
      });
      return;
    }
    if (this.newPassword() !== this.confirmPassword()) {
      showToast({
        title: 'Security',
        message: 'New password and confirmation do not match.',
        type: 'danger',
      });
      return;
    }

    this.currentPassword.set('');
    this.newPassword.set('');
    this.confirmPassword.set('');
    showToast({
      title: 'Security',
      message: 'Password updated successfully (Demo mode).',
      type: 'success',
    });
  }

  //#endregion
}
