import { Component, computed, inject, signal } from '@angular/core';
import { I18nService } from '../../services/i18n.service';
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

  protected readonly categorieChoisie = signal('');
  protected readonly difficulteChoisie = signal('');

  protected readonly categories = computed(() => [
    ...new Set(this.quizService.quizzes().map(q => q.categorie)),
  ]);

  protected readonly quizFiltres = computed(() =>
    this.quizService.quizzes().filter(
      q =>
        (this.categorieChoisie() === '' || q.categorie === this.categorieChoisie()) &&
        (this.difficulteChoisie() === '' || q.difficulte === this.difficulteChoisie()),
    ),
  );

  protected t(cle: string): string {
    return this.i18n.t(cle);
  }

  protected choisirCategorie(event: Event): void {
    this.categorieChoisie.set((event.target as HTMLSelectElement).value);
  }

  protected choisirDifficulte(event: Event): void {
    this.difficulteChoisie.set((event.target as HTMLSelectElement).value);
  }
}