import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { ModeQuiz, Quiz } from '../../models/quiz.model';

@Component({
  selector: 'app-carte-quiz',
  imports: [RouterLink, TranslatePipe],
  templateUrl: './carte-quiz.html',
  styleUrl: './carte-quiz.scss',
})
export class CarteQuiz {
  readonly quiz = input.required<Quiz>();
  readonly modeResolu = input<ModeQuiz>('test');
  readonly libelleMode = input<string>('Mode Test');
  readonly libelleDifficulte = input<string>('');
  readonly libelleQuestions = input<string>('questions');
  readonly libelleJouer = input<string>('Jouer');
  readonly afficherAssignes = input<boolean>(false);
  readonly nbEtudiantsAssignes = input<number>(0);

  protected readonly nombreQuestions = computed(() => this.quiz().questions.length);
}
