export interface NotificationHistoryModel {
  id: string;
  notificationTemplateId?: string | null;
  notificationTemplateName?: string | null;
  receiverId?: string | null;
  receiverName?: string | null;
  entityId?: string | null;
  entityType?: string | null;
  notificationSubject?: string | null;
  notificationBody?: string | null;
  isRead?: boolean | null;
  readAt?: Date | string | null;
  sentStatus?: string | null;

  isDelete?: boolean | null;
  note?: string | null;
  createdAt?: Date | string | null;
  createdBy?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
}

export const NotificationHistoryFields: Record<keyof NotificationHistoryModel, string> = {
  id: 'Id',
  notificationTemplateId: 'NotificationTemplateId',
  notificationTemplateName: 'NotificationTemplateName',
  receiverId: 'ReceiverId',
  receiverName: 'ReceiverName',
  entityId: 'EntityId',
  entityType: 'EntityType',
  notificationSubject: 'NotificationSubject',
  notificationBody: 'NotificationBody',
  isRead: 'IsRead',
  readAt: 'ReadAt',
  sentStatus: 'SentStatus',

  isDelete: 'IsDelete',
  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};
