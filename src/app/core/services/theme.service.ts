import { isPlatformBrowser } from '@angular/common';
import { computed, DOCUMENT, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { BASE_CONSTANTS } from '../constants/base.constant';

export type Theme = typeof BASE_CONSTANTS.lightTheme | typeof BASE_CONSTANTS.darkTheme;
export type Palette = typeof BASE_CONSTANTS.multiPalette | typeof BASE_CONSTANTS.monoPalette;

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  //#region //@ STATE

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly currentTheme = signal(this.getInitialTheme());
  readonly currentPalette = signal(this.getInitialPalette());
  readonly isCollapsed = signal(this.getInitialCollapsed());
  readonly isMobileOpen = signal(false);
  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly isDark = computed(() => this.currentTheme() === BASE_CONSTANTS.darkTheme);
  readonly isMono = computed(() => this.currentPalette() === BASE_CONSTANTS.monoPalette);
  readonly isMulti = computed(() => this.currentPalette() === BASE_CONSTANTS.multiPalette);

  //#endregion

  //#region //@ HELPERS

  private getInitialTheme(): Theme {
    if (this.isBrowser) {
      const savedTheme = localStorage.getItem(BASE_CONSTANTS.themeStorageKey) as Theme;
      return savedTheme || BASE_CONSTANTS.lightTheme;
    }

    return BASE_CONSTANTS.lightTheme;
  }

  private getInitialPalette(): Palette {
    if (this.isBrowser) {
      const savedPalette = localStorage.getItem(BASE_CONSTANTS.paletteStorageKey) as Palette;
      return savedPalette === BASE_CONSTANTS.monoPalette
        ? BASE_CONSTANTS.monoPalette
        : BASE_CONSTANTS.multiPalette;
    }

    return BASE_CONSTANTS.multiPalette;
  }

  private getInitialCollapsed(): boolean {
    if (this.isBrowser) return localStorage.getItem(BASE_CONSTANTS.collapsedStorageKey) === 'true';

    return false;
  }

  private freezeTransitions(): void {
    const root = this.document.documentElement;
    root.classList.add('theme-switching');
    void root.offsetHeight;
    //* requestAnimationFrame() hẹn chạy callback ngay trước lần vẽ màn hình kế tiếp, đồng bộ khung hình trình duyệt.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove('theme-switching');
      });
    });
  }

  //#endregion

  constructor() {
    effect(() => {
      if (this.isBrowser) {
        const theme = this.currentTheme();
        const palette = this.currentPalette();
        const root = this.document.documentElement;
        const isDark = theme === BASE_CONSTANTS.darkTheme;
        const isMono = palette === BASE_CONSTANTS.monoPalette;

        if (isDark) {
          root.setAttribute('data-theme', BASE_CONSTANTS.darkTheme);
          root.style.colorScheme = 'dark';
        } else {
          root.removeAttribute('data-theme');
          root.style.colorScheme = 'light';
        }

        root.setAttribute('data-palette', palette);

        const themeMeta = this.document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
          themeMeta.setAttribute(
            'content',
            isDark ? (isMono ? '#121110' : '#121214') : isMono ? '#f7f5f3' : '#f5f7fc',
          );
        }

        localStorage.setItem(BASE_CONSTANTS.themeStorageKey, theme);
        localStorage.setItem(BASE_CONSTANTS.paletteStorageKey, palette);
      }
    });

    effect(() => {
      if (this.isBrowser) {
        const collapsed = this.isCollapsed();
        const root = this.document.documentElement;

        if (collapsed) root.classList.add('sidebar-collapsed');
        else root.classList.remove('sidebar-collapsed');

        localStorage.setItem(BASE_CONSTANTS.collapsedStorageKey, collapsed.toString());
      }
    });
  }

  //#region //@ METHODS

  toggleTheme() {
    if (this.isBrowser) this.freezeTransitions();

    this.currentTheme.update((theme) =>
      theme === BASE_CONSTANTS.lightTheme ? BASE_CONSTANTS.darkTheme : BASE_CONSTANTS.lightTheme,
    );
  }

  togglePalette() {
    if (this.isBrowser) this.freezeTransitions();

    this.currentPalette.update((palette) =>
      palette === BASE_CONSTANTS.multiPalette
        ? BASE_CONSTANTS.monoPalette
        : BASE_CONSTANTS.multiPalette,
    );
  }

  toggleCollapsed() {
    const view = this.document.defaultView;
    if (view && view.innerWidth < 992) this.isMobileOpen.update((open) => !open);
    else this.isCollapsed.update((collapsed) => !collapsed);
  }

  closeMobileSidebar() {
    this.isMobileOpen.set(false);
  }

  //#endregion
}
