import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { I18nService } from './services/i18n.service';
import { QuizService } from './services/quiz.service';
import { UiStateService } from './services/ui-state.service';
import { NavbarComponent } from './shared/components/navbar/navbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected title = 'quizmaster';

  private readonly quizService = inject(QuizService);
  private readonly document = inject(DOCUMENT);
  protected readonly authService = inject(AuthService);
  protected readonly i18n = inject(I18nService);
  protected readonly uiState = inject(UiStateService);

  constructor() {
    const savedTheme = localStorage.getItem('qm_theme') === 'dark' ? 'dark' : 'light';
    this.document.documentElement.setAttribute('data-theme', savedTheme);
    this.quizService.charger();
  }
}
