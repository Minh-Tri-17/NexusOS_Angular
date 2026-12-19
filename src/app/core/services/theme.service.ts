import { isPlatformBrowser } from '@angular/common';
import { computed, DOCUMENT, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { BASE_CONSTANTS } from '../constants/base.constant';

export type Theme = typeof BASE_CONSTANTS.lightTheme | typeof BASE_CONSTANTS.darkTheme;

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  //#region //@ STATE

  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly currentTheme = signal(this.getInitialTheme());
  readonly isCollapsed = signal(this.getInitialCollapsed());
  readonly isMobileOpen = signal(false);
  //* computed() dùng để tính toán giá trị dựa trên state khác
  readonly isDark = computed(() => this.currentTheme() === BASE_CONSTANTS.darkTheme);

  //#endregion

  //#region //@ HELPERS

  private getInitialTheme(): Theme {
    if (this.isBrowser) {
      const savedTheme = localStorage.getItem(BASE_CONSTANTS.themeStorageKey) as Theme;
      return savedTheme || BASE_CONSTANTS.lightTheme;
    }

    return BASE_CONSTANTS.lightTheme;
  }

  private getInitialCollapsed(): boolean {
    if (this.isBrowser) return localStorage.getItem(BASE_CONSTANTS.collapsedStorageKey) === 'true';

    return false;
  }

  //#endregion

  constructor() {
    effect(() => {
      if (this.isBrowser) {
        const theme = this.currentTheme();
        const root = this.document.documentElement;

        if (theme === BASE_CONSTANTS.darkTheme) {
          root.setAttribute('data-theme', BASE_CONSTANTS.darkTheme);
          root.style.colorScheme = 'dark';
        } else {
          root.removeAttribute('data-theme');
          root.style.colorScheme = 'light';
        }

        const themeMeta = this.document.querySelector('meta[name="theme-color"]');
        if (themeMeta) {
          themeMeta.setAttribute(
            'content',
            theme === BASE_CONSTANTS.darkTheme ? '#121214' : '#f5f7fc',
          );
        }

        localStorage.setItem(BASE_CONSTANTS.themeStorageKey, theme);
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
    this.currentTheme.update((theme) =>
      theme === BASE_CONSTANTS.lightTheme ? BASE_CONSTANTS.darkTheme : BASE_CONSTANTS.lightTheme,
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
