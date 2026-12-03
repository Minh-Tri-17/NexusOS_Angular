import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { showToast } from '../../../../shared/components/toast/toast.util';
import { MailHistory } from '../../mail-history/ui/mail-history';
import { MailTemplate } from '../../mail-template/ui/mail-template';
import { NotificationHistory } from '../../notification-history/ui/notification-history';
import { NotificationTemplate } from '../../notification-template/ui/notification-template';

export type SettingsTab = 'general' | 'security' | 'notifications' | 'status';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, NotificationTemplate, NotificationHistory, MailTemplate, MailHistory],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {
  private readonly authService = inject(AuthService);

  readonly activeTab = signal<SettingsTab>('general');
  readonly avatarUrl = this.authService.avatarUrl;

  //#region //@ TAB 1: GENERAL (MOCK STATE)

  readonly maintenanceMode = signal(false);
  readonly selfServicePortal = signal(true);
  readonly payrollLock = signal(true);
  readonly autoBackups = signal(true);

  readonly dateFormat = signal('MMM DD, YYYY (May 20, 2026)');
  readonly workWeek = signal('Monday - Friday (5 Days)');

  readonly orgName = signal('Acme Corporation');
  readonly industrySector = signal('Technology & Software');
  readonly companySize = signal('500 - 1,000 employees');
  readonly timezone = signal('(GMT-07:00) Pacific Time (US & Canada)');
  readonly baseCurrency = signal('USD ($) - US Dollar');
  readonly defaultLanguage = signal('English (US)');

  readonly adminFullName = signal('Spencer');
  readonly adminEmployeeId = signal('EMP-89204');
  readonly adminEmail = signal('spencer.admin@acme.com');
  readonly adminPhone = signal('+1 (555) 123-4567');
  readonly adminDepartment = signal('Information Technology');
  readonly adminJobTitle = signal('Chief Technology Officer');
  readonly adminOfficeLocation = signal('Global HQ - San Francisco');
  readonly adminEmploymentType = signal('Full-Time (Permanent)');

  //#endregion

  //#region //@ TAB 2: SECURITY (MOCK STATE)

  readonly require2FA = signal(true);
  readonly sessionTimeout = signal('30 mins');
  readonly currentPassword = signal('');
  readonly newPassword = signal('');
  readonly confirmPassword = signal('');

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

  //#region //@ TAB 3: NOTIFICATIONS

  readonly emailNotifications = signal(true);
  readonly pushNotifications = signal(true);
  readonly smsBroadcasts = signal(false);

  //#endregion

  //#region //@ TAB 4: SYSTEM STATUS & AUDIT (MOCK DATA)

  readonly recentConfigChanges = [
    {
      avatar:
        'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=120&auto=format&fit=crop&q=80',
      title: 'Password policy updated',
      meta: 'Spencer • 2 hours ago',
    },
    {
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&auto=format&fit=crop&q=80',
      title: 'New role "Recruiter" created',
      meta: 'Olivia Brown • 1 day ago',
    },
    {
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
      title: 'SMS notifications enabled',
      meta: 'Liam Smith • 2 days ago',
    },
  ];

  //#endregion

  //#region //@ ACTIONS (DEMO UI FEEDBACK)

  setActiveTab(tab: SettingsTab): void {
    this.activeTab.set(tab);
  }

  handleResetDefaults(): void {
    this.maintenanceMode.set(false);
    this.selfServicePortal.set(true);
    this.payrollLock.set(true);
    this.autoBackups.set(true);
    this.require2FA.set(true);
    this.sessionTimeout.set('30 mins');
    this.emailNotifications.set(true);
    this.pushNotifications.set(true);
    this.smsBroadcasts.set(false);

    showToast({
      title: 'Settings',
      message: 'All system preferences have been restored to default values (Demo).',
      type: 'info',
    });
  }

  handleDemoSave(sectionName: string): void {
    showToast({
      title: sectionName,
      message: `${sectionName} changes saved successfully (Demo mode).`,
      type: 'success',
    });
  }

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

  handleDangerAction(action: 'deactivate' | 'reset'): void {
    if (action === 'deactivate') {
      this.selfServicePortal.set(false);
      showToast({
        title: 'Danger Zone',
        message: 'Employee Self-Service Portal has been deactivated (Demo mode).',
        type: 'warning',
      });
    } else {
      this.handleResetDefaults();
    }
  }

  //#endregion
}
