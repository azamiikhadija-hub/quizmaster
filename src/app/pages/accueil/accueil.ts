import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService, Langue } from '../../services/i18n.service';

@Component({
  imports: [RouterLink],
  selector: 'app-accueil',
  styleUrl: './accueil.scss',
  templateUrl: './accueil.html',
})
export class Accueil {
  protected readonly i18n = inject(I18nService);
  protected readonly logoDisponible = signal(true);

  // TODO : supprimer ce dictionnaire quand t() de i18n.service.ts (D1) sera termine.
  private readonly secours: Record<Langue, Record<string, string>> = {
    fr: {
      'home.sousTitre': 'Testez vos connaissances, cr\u00e9ez vos quiz !',
      'home.btnCatalogue': 'Voir le catalogue',
      'home.btnCreer': 'Cr\u00e9er un quiz',
    },
    en: {
      'home.sousTitre': 'Test your knowledge, create your quizzes!',
      'home.btnCatalogue': 'Browse the catalogue',
      'home.btnCreer': 'Create a quiz',
    },
    ar: {
      'home.sousTitre': '\u0627\u062e\u062a\u0628\u0631 \u0645\u0639\u0644\u0648\u0645\u0627\u062a\u0643 \u0648\u0623\u0646\u0634\u0626 \u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a\u0643 \u0627\u0644\u062e\u0627\u0635\u0629!',
      'home.btnCatalogue': '\u062a\u0635\u0641\u0651\u062d \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a',
      'home.btnCreer': '\u0625\u0646\u0634\u0627\u0621 \u0627\u062e\u062a\u0628\u0627\u0631 \u062c\u062f\u064a\u062f',
    },
  };

  protected t(cle: string): string {
    const valeur = this.i18n.t(cle);
    if (valeur !== cle) {
      return valeur;
    }
    return this.secours[this.i18n.lang()][cle] ?? cle;
  }

  protected changerLangue(event: Event): void {
    const valeur = (event.target as HTMLSelectElement).value as Langue;
    this.i18n.setLang(valeur);
  }
}
