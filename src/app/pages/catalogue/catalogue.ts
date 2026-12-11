import { Component, inject } from '@angular/core';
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

  protected t(cle: string): string {
    return this.i18n.t(cle);
  }
}
