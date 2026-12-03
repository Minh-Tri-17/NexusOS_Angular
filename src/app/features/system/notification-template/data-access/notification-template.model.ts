export interface NotificationTemplateModel {
  id: string;
  notificationTemplateCode?: string | null;
  notificationTemplateName?: string | null;
  notificationTemplateSubject?: string | null;
  notificationTemplateContent?: string | null;

  isDelete?: boolean | null;
  note?: string | null;
  createdAt?: Date | string | null;
  createdBy?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
}

export const NotificationTemplateFields: Record<keyof NotificationTemplateModel, string> = {
  id: 'Id',
  notificationTemplateCode: 'NotificationTemplateCode',
  notificationTemplateName: 'NotificationTemplateName',
  notificationTemplateSubject: 'NotificationTemplateSubject',
  notificationTemplateContent: 'NotificationTemplateContent',

  isDelete: 'IsDelete',
  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};
