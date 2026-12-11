import { Component, inject, computed } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { QuizService } from '../../services/quiz.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-resultats',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './resultats.component.html',
  styleUrl: './resultats.component.scss'
})
export class ResultatsComponent {
  private readonly quizService = inject(QuizService);
  private readonly router = inject(Router);

  readonly resultat = this.quizService.dernierResultat;

  readonly tauxPourcent = computed(() => {
    const r = this.resultat();
    if (!r || r.total <= 0) return 0;
    return Math.round((r.score / r.total) * 100);
  });

  rejouer(): void {
    const r = this.resultat();
    if (r) {
      void this.router.navigate(['/quiz', r.quizId]);
    }
  }
}