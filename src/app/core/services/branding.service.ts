import { computed, inject, Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { SystemBrandingModel } from '../../features/system/settings/data-access/system-setting.model';
import { API_CONSTANTS } from '../constants/api.constants';
import { Result } from '../models/common.model';
import { BaseApiService } from './base-api.service';
import { ThemeService } from './theme.service';

@Injectable({
  providedIn: 'root',
})
export class BrandingService extends BaseApiService {
  private readonly title = inject(Title);
  private readonly themeService = inject(ThemeService);

  //#region //@ PROPS

  readonly defaultBrandName = 'Nexus';
  readonly defaultLogoUrl = '/images/logo-multi.png';
  readonly monoLogoUrl = '/images/logo-mono.png';

  //#endregion

  //#region //@ STATE

  readonly orgName = signal('');
  readonly orgLogoUrl = signal('');
  readonly industrySector = signal('');
  readonly brandName = computed(() => this.orgName().trim() || this.defaultBrandName);
  readonly brandLogoUrl = computed(
    () =>
      this.orgLogoUrl().trim() ||
      (this.themeService.isMono() ? this.monoLogoUrl : this.defaultLogoUrl),
  );
  readonly brandSubtitle = computed(() => this.industrySector().trim());

  private hasLoaded = false;
  private loadingPromise: Promise<void> | null = null;

  //#endregion

  //#region //@ METHODS

  loadBranding(force = false): Promise<void> {
    if (this.hasLoaded && !force) return Promise.resolve();
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = (async () => {
      try {
        const res = await this.getHttp<Result<SystemBrandingModel>>(
          API_CONSTANTS.systemSetting.getBranding,
        );
        if (res?.isSuccess && res.result) {
          this.applyBranding(
            res.result.orgName,
            res.result.orgLogoUrl,
            res.result.industrySector,
          );
          this.hasLoaded = true;
        }
      } catch {
      } finally {
        this.loadingPromise = null;
      }
    })();

    return this.loadingPromise;
  }

  updateBranding(partial: { orgName?: string; orgLogoUrl?: string; industrySector?: string }): void {
    if (partial.orgName !== undefined) this.orgName.set(partial.orgName.trim());
    if (partial.orgLogoUrl !== undefined) this.orgLogoUrl.set(partial.orgLogoUrl.trim());
    if (partial.industrySector !== undefined) this.industrySector.set(partial.industrySector.trim());
    this.title.setTitle(this.brandName());
  }

  handleLogoError(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (!img) return;
    if (!img.src.endsWith(this.defaultLogoUrl)) img.src = this.defaultLogoUrl;
  }

  private applyBranding(
    orgName?: string | null,
    orgLogoUrl?: string | null,
    industrySector?: string | null,
  ): void {
    this.orgName.set((orgName ?? '').trim());
    this.orgLogoUrl.set((orgLogoUrl ?? '').trim());
    this.industrySector.set((industrySector ?? '').trim());
    this.title.setTitle(this.brandName());
  }

  //#endregion
}
