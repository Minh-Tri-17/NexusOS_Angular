export interface FileUploadResult {
  url: string;
  fileName: string;
  originalFileName: string;
  subFolder: string;
  contentType: string;
  size: number;
}

export const FILE_SUB_FOLDERS = {
  employees: 'employees',
  candidates: 'candidates',
  leaveRequests: 'leave-requests',
  common: 'common',
} as const;

export type FileSubFolder = (typeof FILE_SUB_FOLDERS)[keyof typeof FILE_SUB_FOLDERS];

export type FileUploadKind = 'image' | 'document';

export const FILE_UPLOAD_RULES: Record<
  FileUploadKind,
  { maxSizeMB: number; maxSizeBytes: number; extensions: readonly string[]; accept: string }
> = {
  image: {
    maxSizeMB: 10,
    maxSizeBytes: 10 * 1024 * 1024,
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
    accept: '.jpg,.jpeg,.png,.webp,.gif',
  },
  document: {
    maxSizeMB: 20,
    maxSizeBytes: 20 * 1024 * 1024,
    extensions: ['.pdf', '.doc', '.docx', '.xls', '.xlsx'],
    accept: '.pdf,.doc,.docx,.xls,.xlsx',
  },
};
