import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { showToast } from '../../shared/components/toast/toast.util';
import { API_CONSTANTS } from '../constants/api.constants';
import { Result } from '../models/common.model';
import {
  FILE_SUB_FOLDERS,
  FILE_UPLOAD_RULES,
  FileSubFolder,
  FileUploadKind,
  FileUploadResult,
} from '../models/file.model';
import { BaseApiService } from './base-api.service';

@Injectable({
  providedIn: 'root',
})
export class FileApiService extends BaseApiService {
  private readonly translateService = inject(TranslateService);

  validateFile(file: File, kind: FileUploadKind): boolean {
    const rule = FILE_UPLOAD_RULES[kind];
    const dotIndex = file.name.lastIndexOf('.');
    const extension = dotIndex >= 0 ? file.name.slice(dotIndex).toLowerCase() : '';

    if (!extension || !rule.extensions.includes(extension)) {
      showToast({
        message: `${this.translateService.instant('common.invalidFileType')} ${rule.extensions.join(', ')}`,
        type: 'danger',
      });
      return false;
    }

    if (file.size > rule.maxSizeBytes) {
      showToast({
        message: `${this.translateService.instant('common.fileSizeExceedsLimit')} ${rule.maxSizeMB}MB`,
        type: 'danger',
      });
      return false;
    }

    return true;
  }

  upload(
    file: File,
    subFolder: FileSubFolder = FILE_SUB_FOLDERS.common,
  ): Promise<Result<FileUploadResult>> {
    const formData = new FormData();
    formData.append('file', file);
    return this.postHttp<Result<FileUploadResult>>(API_CONSTANTS.file.upload, formData, {
      subFolder,
    });
  }

  delete(fileUrl: string): Promise<Result<boolean>> {
    return this.deleteHttp<Result<boolean>>(API_CONSTANTS.file.delete, undefined, { fileUrl });
  }

  async download(fileUrl: string, fallbackFileName?: string): Promise<void> {
    if (!fileUrl) return;

    const blob = await this.getBlobHttp(API_CONSTANTS.file.download, { fileUrl });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fallbackFileName || this.extractFileName(fileUrl) || 'download';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  async openInNewTab(fileUrl: string): Promise<void> {
    if (!fileUrl) return;

    const blob = await this.getBlobHttp(API_CONSTANTS.file.download, { fileUrl });
    const objectUrl = URL.createObjectURL(blob);
    const openedWindow = window.open(objectUrl, '_blank', 'noopener,noreferrer');

    if (!openedWindow) {
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = this.extractFileName(fileUrl) || 'download';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);
      return;
    }

    setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  }

  extractFileName(fileUrl: string | null | undefined): string {
    if (!fileUrl) return '';
    const cleanPath = fileUrl.split('?')[0].replace(/\\/g, '/');
    const segments = cleanPath.split('/').filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : fileUrl;
  }
}
