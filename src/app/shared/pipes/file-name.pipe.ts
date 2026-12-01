import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fileName',
  standalone: true,
})
export class FileNamePipe implements PipeTransform {
  transform(fileUrl: string | null | undefined): string {
    if (!fileUrl) return '';

    const cleanPath = fileUrl.split('?')[0].replace(/\\/g, '/');
    const segments = cleanPath.split('/').filter(Boolean);
    return segments.length > 0 ? segments[segments.length - 1] : fileUrl;
  }
}
