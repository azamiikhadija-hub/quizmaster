import { Component, inject, signal } from '@angular/core';
import { I18nService, Langue } from '../../services/i18n.service';
import { QuizService } from '../../services/quiz.service';
import { CarteQuiz } from '../../shared/components/carte-quiz/carte-quiz';

@Component({
  imports: [CarteQuiz],
  selector: 'app-catalogue',
  styleUrl: './catalogue.scss',
  templateUrl: './catalogue.html',
})
export class Catalogue {
  protected readonly i18n = inject(I18nService);
  protected readonly quizService = inject(QuizService);

  // TODO : supprimer ce dictionnaire quand t() de i18n.service.ts (D1) sera termine.
  private readonly secours: Record<Langue, Record<string, string>> = {
    fr: {
      'catalogue.titre': 'Catalogue des quiz',
      'catalogue.intro': 'Choisis un quiz et lance-toi !',
      'catalogue.questions': 'questions',
      'catalogue.jouer': 'Jouer',
      'catalogue.facile': 'Facile',
      'catalogue.moyen': 'Moyen',
      'catalogue.difficile': 'Difficile',
      'catalogue.vide': 'Aucun quiz disponible pour le moment.',
    },
    en: {
      'catalogue.titre': 'Quiz catalogue',
      'catalogue.intro': 'Pick a quiz and get started!',
      'catalogue.questions': 'questions',
      'catalogue.jouer': 'Play',
      'catalogue.facile': 'Easy',
      'catalogue.moyen': 'Medium',
      'catalogue.difficile': 'Hard',
      'catalogue.vide': 'No quiz available yet.',
    },
    ar: {
      'catalogue.titre': '\u0641\u0647\u0631\u0633 \u0627\u0644\u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a',
      'catalogue.intro': '\u0627\u062e\u062a\u0631 \u0627\u062e\u062a\u0628\u0627\u0631\u0627 \u0648\u0627\u0628\u062f\u0623!',
      'catalogue.questions': '\u0623\u0633\u0626\u0644\u0629',
      'catalogue.jouer': '\u0627\u0628\u062f\u0623',
      'catalogue.facile': '\u0633\u0647\u0644',
      'catalogue.moyen': '\u0645\u062a\u0648\u0633\u0637',
      'catalogue.difficile': '\u0635\u0639\u0628',
      'catalogue.vide': '\u0644\u0627 \u062a\u0648\u062c\u062f \u0627\u062e\u062a\u0628\u0627\u0631\u0627\u062a \u062d\u0627\u0644\u064a\u0627.',
    },
  };

  protected readonly logoDisponible = signal(true);

  protected t(cle: string): string {
    const valeur = this.i18n.t(cle);
    if (valeur !== cle) {
      return valeur;
    }
    return this.secours[this.i18n.lang()][cle] ?? cle;
  }
}
