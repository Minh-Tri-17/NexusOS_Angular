export interface MailHistoryModel {
  id: string;
  mailTemplateId?: string | null;
  mailTemplateName?: string | null;
  entityId?: string | null;
  entityType?: string | null;
  receiverEmail?: string | null;
  mailSubject?: string | null;
  mailBody?: string | null;
  sentStatus?: string | null;

  isDelete?: boolean | null;
  note?: string | null;
  createdAt?: Date | string | null;
  createdBy?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
}

export const MailHistoryFields: Record<keyof MailHistoryModel, string> = {
  id: 'Id',
  mailTemplateId: 'MailTemplateId',
  mailTemplateName: 'MailTemplateName',
  entityId: 'EntityId',
  entityType: 'EntityType',
  receiverEmail: 'ReceiverEmail',
  mailSubject: 'MailSubject',
  mailBody: 'MailBody',
  sentStatus: 'SentStatus',

  isDelete: 'IsDelete',
  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};
