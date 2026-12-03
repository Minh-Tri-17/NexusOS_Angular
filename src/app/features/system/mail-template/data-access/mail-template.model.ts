export interface MailTemplateModel {
  id: string;
  mailTemplateCode?: string | null;
  mailTemplateName?: string | null;
  mailTemplateSubject?: string | null;
  mailTemplateContent?: string | null;

  isDelete?: boolean | null;
  note?: string | null;
  createdAt?: Date | string | null;
  createdBy?: string | null;
  updatedAt?: Date | string | null;
  updatedBy?: string | null;
}

export const MailTemplateFields: Record<keyof MailTemplateModel, string> = {
  id: 'Id',
  mailTemplateCode: 'MailTemplateCode',
  mailTemplateName: 'MailTemplateName',
  mailTemplateSubject: 'MailTemplateSubject',
  mailTemplateContent: 'MailTemplateContent',

  isDelete: 'IsDelete',
  note: 'Note',
  createdAt: 'CreatedAt',
  createdBy: 'CreatedBy',
  updatedAt: 'UpdatedAt',
  updatedBy: 'UpdatedBy',
};
