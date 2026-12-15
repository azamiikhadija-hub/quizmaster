import { DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export type LangCode = 'ar' | 'fr' | 'en';
export type TextDir = 'rtl' | 'ltr';

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);
  private readonly storageKey = 'qm_lang';

  readonly lang = signal<LangCode>(this.readInitialLang());
  readonly dir = computed<TextDir>(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  readonly translations = signal<Record<string, unknown>>({});

  constructor() {
    effect(() => {
      const htmlEl = this.document.documentElement;
      htmlEl.lang = this.lang();
      htmlEl.dir = this.dir();
    });
    void this.setLang(this.lang());
  }

  private readInitialLang(): LangCode {
    const saved = localStorage.getItem(this.storageKey);
    if (saved === 'ar' || saved === 'fr' || saved === 'en') {
      return saved;
    }
    return 'fr';
  }

  async setLang(newLang: LangCode): Promise<void> {
    this.lang.set(newLang);
    localStorage.setItem(this.storageKey, newLang);

    try {
      const data = await firstValueFrom(
        this.http.get<Record<string, unknown>>(`assets/i18n/${newLang}.json`),
      );
      this.translations.set(data ?? {});
    } catch {
      this.translations.set({});
    }
  }

  t(key: string, params?: Record<string, string | number>): string {
    const parts = key.split('.');
    let current: unknown = this.translations();

    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = (current as Record<string, unknown>)[part];
      } else {
        return key;
      }
    }

    if (typeof current !== 'string') {
      return key;
    }

    if (!params) {
      return current;
    }

    return Object.entries(params).reduce(
      (acc, [paramKey, paramVal]) => acc.replaceAll(`{{${paramKey}}}`, String(paramVal)),
      current,
    );
  }
}
