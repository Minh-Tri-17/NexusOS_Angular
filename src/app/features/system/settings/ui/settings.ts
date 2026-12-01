import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NgbCollapseModule } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../../core/services/auth.service';
import { showToast } from '../../../../shared/components/toast/toast.util';

export type SettingsTab = 'general' | 'security' | 'notifications' | 'status';

interface NotificationTemplateItem {
  id: string;
  title: string;
  category: 'In-App Alert' | 'Push Notice' | 'System Banner';
  badgeClass: string;
  trigger: string;
  preview: string;
  status: 'Active' | 'Inactive';
  selected: boolean;
}

interface EmailTemplateItem {
  id: string;
  title: string;
  category: 'Onboarding' | 'HR Operations' | 'Security' | 'Payroll' | 'Finance';
  badgeClass: string;
  subject: string;
  format: 'HTML Engine' | 'Plain Text';
  meta: string;
  status: 'Active' | 'Draft';
  selected: boolean;
}

interface HistoryLogItem {
  title: string;
  badgeText: string;
  badgeIcon: string;
  badgeClass: string;
  recipient: string;
  timeAgo: string;
}

@Component({
  selector: 'app-settings',
  imports: [FormsModule, NgbCollapseModule],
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

  //#region //@ TAB 3: NOTIFICATIONS (MOCK STATE)

  readonly emailNotifications = signal(true);
  readonly pushNotifications = signal(true);
  readonly smsBroadcasts = signal(false);

  readonly notifFilterCollapsed = signal(true);
  readonly notifSearch = signal('');
  readonly notifCategoryFilter = signal('');
  readonly notifTriggerFilter = signal('');
  readonly notifStatusFilter = signal('');

  readonly emailFilterCollapsed = signal(true);
  readonly emailSearch = signal('');
  readonly emailCategoryFilter = signal('');
  readonly emailFormatFilter = signal('');
  readonly emailStatusFilter = signal('');

  readonly notificationTemplates = signal<NotificationTemplateItem[]>([
    {
      id: 'nt-1',
      title: 'Leave Request Submitted',
      category: 'In-App Alert',
      badgeClass: 'badge-blue',
      trigger: 'Leave Approval Module',
      preview: '"[Employee Name] has submitted a new leave request for [Dates]."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-2',
      title: 'Payslip Ready Notice',
      category: 'Push Notice',
      badgeClass: 'badge-purple',
      trigger: 'Payroll Publication',
      preview: '"Your payslip for [Month/Year] is ready for download."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-3',
      title: 'System Maintenance Warning',
      category: 'System Banner',
      badgeClass: 'badge-amber',
      trigger: 'System Scheduled Event',
      preview: '"System maintenance will begin at [Time]. Save your work."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-4',
      title: 'Attendance Anomaly Alert',
      category: 'Push Notice',
      badgeClass: 'badge-red',
      trigger: 'Attendance Audit Engine',
      preview: '"Unexcused absence recorded for [Employee Name] on [Date]."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-5',
      title: 'Overtime Request Approval',
      category: 'In-App Alert',
      badgeClass: 'badge-green',
      trigger: 'OT Approval Workflow',
      preview: '"Your overtime request for [Hours] hrs on [Date] has been approved."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-6',
      title: 'Performance Review Milestone',
      category: 'In-App Alert',
      badgeClass: 'badge-indigo',
      trigger: 'KPI Evaluation Module',
      preview: '"Q3 Performance Review form is now open for self-assessment."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-7',
      title: 'Security Login from New IP',
      category: 'System Banner',
      badgeClass: 'badge-red',
      trigger: 'Audit Guard Service',
      preview: '"New login detected from IP [IP_Address] ([Location])."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-8',
      title: 'Document Expiration Warning',
      category: 'Push Notice',
      badgeClass: 'badge-slate',
      trigger: 'Compliance Engine',
      preview: '"Work permit for [Employee Name] expires in 30 days."',
      status: 'Active',
      selected: false,
    },
    {
      id: 'nt-9',
      title: 'Shift Roster Published',
      category: 'In-App Alert',
      badgeClass: 'badge-blue',
      trigger: 'Roster Scheduler',
      preview: '"New work shift roster for next week has been published."',
      status: 'Active',
      selected: false,
    },
  ]);

  readonly filteredNotificationTemplates = computed(() => {
    const q = this.notifSearch().trim().toLowerCase();
    const cat = this.notifCategoryFilter();
    const trig = this.notifTriggerFilter().toLowerCase();
    const status = this.notifStatusFilter();

    return this.notificationTemplates().filter((item) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.preview.toLowerCase().includes(q)) {
        return false;
      }
      if (cat && item.category !== cat) return false;
      if (trig && !item.trigger.toLowerCase().includes(trig)) return false;
      if (status && item.status !== status) return false;
      return true;
    });
  });

  readonly notificationHistory: HistoryLogItem[] = [
    {
      title: 'Leave Approval Alert',
      badgeText: 'Delivered',
      badgeIcon: 'fa-circle-check',
      badgeClass: 'badge-green',
      recipient: 'Alex Johnson',
      timeAgo: '10 mins ago',
    },
    {
      title: 'Payslip Ready Notice',
      badgeText: 'Sent (142)',
      badgeIcon: 'fa-paper-plane',
      badgeClass: 'badge-blue',
      recipient: 'All Active Staff',
      timeAgo: '1 hour ago',
    },
    {
      title: 'System Maintenance Banner',
      badgeText: 'Broadcast',
      badgeIcon: 'fa-eye',
      badgeClass: 'badge-amber',
      recipient: 'System Wide',
      timeAgo: '3 hours ago',
    },
    {
      title: 'Security Login Warning',
      badgeText: 'Alert',
      badgeIcon: 'fa-triangle-exclamation',
      badgeClass: 'badge-red',
      recipient: 'Spencer Davis',
      timeAgo: '5 hours ago',
    },
    {
      title: 'Overtime Request Approval',
      badgeText: 'Delivered',
      badgeIcon: 'fa-circle-check',
      badgeClass: 'badge-green',
      recipient: 'Sarah Connor',
      timeAgo: 'Yesterday',
    },
  ];

  readonly emailTemplates = signal<EmailTemplateItem[]>([
    {
      id: 'et-1',
      title: 'Welcome New Employee',
      category: 'Onboarding',
      badgeClass: 'badge-green',
      subject: 'Welcome to Acme Corp! Set up your profile',
      format: 'HTML Engine',
      meta: 'HTML Layout • Auto-sent on account creation',
      status: 'Active',
      selected: false,
    },
    {
      id: 'et-2',
      title: 'Leave Approval Status',
      category: 'HR Operations',
      badgeClass: 'badge-blue',
      subject: 'Your Leave Request for [Dates] has been [Status]',
      format: 'HTML Engine',
      meta: 'HTML Layout • Auto-sent on manager action',
      status: 'Active',
      selected: false,
    },
    {
      id: 'et-3',
      title: 'Password Security Reset',
      category: 'Security',
      badgeClass: 'badge-purple',
      subject: 'Security Notice: Password Reset Link',
      format: 'HTML Engine',
      meta: 'HTML Layout • Expires in 15 minutes',
      status: 'Active',
      selected: false,
    },
    {
      id: 'et-4',
      title: 'Monthly Payslip Statement',
      category: 'Payroll',
      badgeClass: 'badge-indigo',
      subject: 'Your Payslip for [Month/Year] is Available',
      format: 'HTML Engine',
      meta: 'HTML Layout • Encrypted PDF attachment',
      status: 'Active',
      selected: false,
    },
    {
      id: 'et-5',
      title: 'Expense Claim Approval',
      category: 'Finance',
      badgeClass: 'badge-amber',
      subject: 'Expense Claim #[Claim_ID] Approved for Reimbursement',
      format: 'Plain Text',
      meta: 'Plain Text • Auto-sent on finance sign-off',
      status: 'Active',
      selected: false,
    },
  ]);

  readonly filteredEmailTemplates = computed(() => {
    const q = this.emailSearch().trim().toLowerCase();
    const cat = this.emailCategoryFilter();
    const fmt = this.emailFormatFilter();
    const status = this.emailStatusFilter();

    return this.emailTemplates().filter((item) => {
      if (q && !item.title.toLowerCase().includes(q) && !item.subject.toLowerCase().includes(q)) {
        return false;
      }
      if (cat && item.category !== cat) return false;
      if (fmt && item.format !== fmt) return false;
      if (status && item.status !== status) return false;
      return true;
    });
  });

  readonly emailHistory: HistoryLogItem[] = [
    {
      title: 'Welcome New Employee',
      badgeText: 'Opened',
      badgeIcon: 'fa-envelope-open',
      badgeClass: 'badge-green',
      recipient: 'michael.brown@acme.com',
      timeAgo: '25 mins ago',
    },
    {
      title: 'Leave Approval Status',
      badgeText: 'Delivered',
      badgeIcon: 'fa-circle-check',
      badgeClass: 'badge-green',
      recipient: 'emma.watson@acme.com',
      timeAgo: '2 hours ago',
    },
    {
      title: 'Monthly Payslip Statement',
      badgeText: 'Queued',
      badgeIcon: 'fa-clock',
      badgeClass: 'badge-blue',
      recipient: 'finance-dept@acme.com',
      timeAgo: '4 hours ago',
    },
    {
      title: 'Password Security Reset',
      badgeText: 'Reset Used',
      badgeIcon: 'fa-key',
      badgeClass: 'badge-purple',
      recipient: 'david.miller@acme.com',
      timeAgo: '6 hours ago',
    },
    {
      title: 'Expense Claim Approval',
      badgeText: 'Sent',
      badgeIcon: 'fa-paperclip',
      badgeClass: 'badge-slate',
      recipient: 'accounting@acme.com',
      timeAgo: 'Yesterday',
    },
  ];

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

  clearNotifFilters(): void {
    this.notifSearch.set('');
    this.notifCategoryFilter.set('');
    this.notifTriggerFilter.set('');
    this.notifStatusFilter.set('');
  }

  clearEmailFilters(): void {
    this.emailSearch.set('');
    this.emailCategoryFilter.set('');
    this.emailFormatFilter.set('');
    this.emailStatusFilter.set('');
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
