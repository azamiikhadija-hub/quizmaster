import { Component, inject } from '@angular/core';
import { I18nService, LangCode } from '../../../services/i18n.service';

@Component({
  selector: 'app-langue-selector',
  standalone: true,
  templateUrl: './langue-selector.component.html',
  styleUrl: './langue-selector.component.scss'
})
export class LangueSelectorComponent {
  readonly i18n = inject(I18nService);

  readonly langues: { code: LangCode; label: string }[] = [
    { code: 'fr', label: 'FR' },
    { code: 'en', label: 'EN' },
    { code: 'ar', label: 'العربية' }
  ];

  changerLangue(code: LangCode): void {
    void this.i18n.setLang(code);
  }
}