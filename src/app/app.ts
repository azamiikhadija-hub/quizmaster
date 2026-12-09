import { Component, inject } from '@angular/core';
import { QuizService } from './services/quiz.service';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected title = 'quizmaster';

  private quizService = inject(QuizService);

  constructor() {
    this.quizService.charger();
   
  }
}