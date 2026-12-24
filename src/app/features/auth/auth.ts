import { Component, inject, ViewEncapsulation } from '@angular/core';
import { NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { TranslatePipe } from '@ngx-translate/core';
import { BrandingService } from '../../core/services/branding.service';
import { ThemeService } from '../../core/services/theme.service';
import { Languages } from '../../shared/components/languages/languages';
import { LoginForm } from './ui/login-form/login-form';
import { PainterlyBg } from './ui/painterly-bg/painterly-bg';

@Component({
  selector: 'app-auth',
  imports: [LoginForm, PainterlyBg, Languages, NgbDropdownModule, TranslatePipe],
  templateUrl: './auth.html',
  styleUrl: './auth.scss',
  encapsulation: ViewEncapsulation.None,
})
export class Auth {
  protected readonly themeService = inject(ThemeService);
  protected readonly brandingService = inject(BrandingService);

  //#region //@ METHODS

  handleToggleTheme() {
    this.themeService.toggleTheme();
  }

  handleTogglePalette() {
    this.themeService.togglePalette();
  }

  //#endregion
}
