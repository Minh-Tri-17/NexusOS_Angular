import { Component, computed, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-pagination',
  imports: [FormsModule, TranslatePipe],
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class Pagination {
  //#region //@ PROPS

  pageIndex = model<number>(1);
  pageSize = model<number>(20);
  totalRecord = input<number>(0);
  recordRange = input<string>();
  pageCount = input<number>(0);
  isLoading = input<boolean>(false);
  reload = output<void>();

  //#endregion

  //#region //@ STATE

  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly pages = computed(() => {
    const list = [];

    for (let i = 1; i <= this.pageCount(); i++) {
      list.push(i);
    }

    return list;
  });
  readonly visiblePages = computed<(number | string)[]>(() => {
    const total = this.pageCount();
    const current = this.pageIndex();
    const delta = 1;

    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

    const range: number[] = [];

    for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
      range.push(i);
    }

    const pages: (number | string)[] = [1];
    if (current - delta > 2) pages.push('...');

    pages.push(...range);

    if (current + delta < total - 1) pages.push('...');

    pages.push(total);

    return pages;
  });

  //#endregion

  //#region //@ METHODS

  handlePageSizeChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.pageSize.set(Number(target.value));
    this.pageIndex.set(1);
  }

  handlePageIndexChange(index: string | number) {
    this.pageIndex.set(Number(index));
  }

  handleReload() {
    if (this.isLoading()) return;
    this.reload.emit();
  }

  //#endregion
}
