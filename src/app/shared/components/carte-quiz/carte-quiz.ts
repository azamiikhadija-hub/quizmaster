import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Quiz } from '../../models/quiz.model';

@Component({
  selector: 'app-carte-quiz',
  imports: [RouterLink],
  templateUrl: './carte-quiz.html',
  styleUrl: './carte-quiz.scss',
})
export class CarteQuiz {
  readonly quiz = input.required<Quiz>();
  readonly libelleDifficulte = input<string>('');
  readonly libelleQuestions = input<string>('questions');
  readonly libelleJouer = input<string>('Jouer');

  protected readonly nombreQuestions = computed(() => this.quiz().questions.length);
}
