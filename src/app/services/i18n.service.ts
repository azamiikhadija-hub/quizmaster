import { Injectable, computed, signal } from '@angular/core';

export type Langue = 'ar' | 'fr' | 'en';

@Injectable({ providedIn: 'root' })
export class I18nService {
  lang = signal<Langue>('fr');
  dir = computed<'rtl' | 'ltr'>(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  setLang(l: Langue): void {
    this.lang.set(l);
    // TODO D1
  }

  t(key: string): string {
    return key; // TODO D1 : retourner la traduction
  }
}