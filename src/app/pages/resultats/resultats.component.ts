import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { I18nService } from '../../services/i18n.service';
import { QuizService } from '../../services/quiz.service';
import { ClassementQuiz } from '../../shared/components/classement-quiz/classement-quiz';
import { Question, Quiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-resultats',
  standalone: true,
  imports: [RouterLink, TranslatePipe, ClassementQuiz],
  templateUrl: './resultats.component.html',
  styleUrl: './resultats.component.scss',
})
export class ResultatsComponent {
  private readonly quizService = inject(QuizService);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);

  readonly resultat = this.quizService.dernierResultat;

  readonly quizAssocie = computed<Quiz | null>(() => {
    const r = this.resultat();
    return r ? (this.quizService.getById(r.quizId) ?? null) : null;
  });

  readonly tauxPourcent = computed(() => {
    const r = this.resultat();
    if (!r || r.total <= 0) return 0;
    return Math.round((r.score / r.total) * 100);
  });

  questionPour(questionId: number): Question | undefined {
    return this.quizAssocie()?.questions.find((q) => q.id === questionId);
  }

  explicationPour(questionId: number): string {
    const q = this.questionPour(questionId);
    if (!q) {
      return '';
    }
    if (q.explication && q.explication.trim().length > 0) {
      return q.explication;
    }
    const bonne = q.choix[q.indexBonneReponse] ?? '';
    return this.i18n.t('passage.defaultExplanation', { answer: bonne });
  }

  rejouer(): void {
    const r = this.resultat();
    if (r) {
      void this.router.navigate(['/quiz', r.quizId]);
    }
  }
}
