import { Component, computed, inject, input } from '@angular/core';
import { ClassementService } from '../../../services/classement.service';
import { I18nService } from '../../../services/i18n.service';

@Component({
  selector: 'app-classement-quiz',
  imports: [],
  templateUrl: './classement-quiz.html',
  styleUrl: './classement-quiz.scss',
})
export class ClassementQuiz {
  private readonly classement = inject(ClassementService);
  protected readonly i18n = inject(I18nService);

  readonly quizId = input.required<string>();

  protected readonly entrees = computed(() => this.classement.top5(this.quizId()));
}
