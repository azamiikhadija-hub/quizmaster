import { Pipe, PipeTransform, inject, effect } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { I18nService } from '../services/i18n.service';

@Pipe({
  name: 't',
  standalone: true,
  pure: false
})
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18nService);
  private readonly document = inject(DOCUMENT);

  constructor() {
    effect(() => {
      const htmlEl = this.document.documentElement;
      htmlEl.lang = this.i18n.lang();
      htmlEl.dir = this.i18n.dir();
    });
  }

  transform(key: string): string {
    return this.i18n.t(key);
  }
}
