import { BarreProgression } from '../../shared/barre-progression/barre-progression';
import { Component, DestroyRef, computed, effect, inject, signal, untracked } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { QuizService } from '../../services/quiz.service';
import { TimerService } from '../../services/timer.service';
import { Reponse } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-passage-quiz',
    imports: [BarreProgression],
  templateUrl: './passage-quiz.html',
  styleUrl: './passage-quiz.scss'
})
export class PassageQuiz {
  private route = inject(ActivatedRoute);
  private quizService = inject(QuizService);
  readonly timer = inject(TimerService);

  private id = this.route.snapshot.paramMap.get('id');

  // Pseudo
  pseudo = signal('');
  erreurPseudo = signal('');

  // État de la partie
  demarre = signal(false);
  index = signal(0);
  score = signal(0);
  choixFait = signal<number | null>(null);
  repondu = signal(false);
  termine = signal(false);
  reponses = signal<Reponse[]>([]);

  // Valeurs calculées
  quiz = computed(() => this.quizService.quizzes().find(q => q.id === this.id));
  question = computed(() => this.quiz()?.questions[this.index()]);
  total = computed(() => this.quiz()?.questions.length ?? 0);
  estDerniere = computed(() => this.index() + 1 >= this.total());

  constructor() {
    // Temps écoulé : on enregistre "pas de réponse"
    effect(() => {
      const fini = this.timer.expire();
      if (fini && this.demarre() && !this.repondu() && !this.termine()) {
        untracked(() => this.repondre(null));
      }
    });

    // Arrête le timer quand on quitte la page
    inject(DestroyRef).onDestroy(() => this.timer.arreter());
  }

  majPseudo(valeur: string): void {
    this.pseudo.set(valeur);
    this.erreurPseudo.set('');
  }

  commencer(): void {
    const p = this.pseudo().trim();
    if (p.length < 2 || p.length > 15) {
      this.erreurPseudo.set('Le pseudo doit contenir entre 2 et 15 caractères.');
      return;
    }
    const q = this.quiz();
    if (!q) return;

    this.pseudo.set(p);
    this.demarre.set(true);
    this.timer.demarrer(q.tempsParQuestion);
  }

  repondre(i: number | null): void {
    if (this.repondu()) return;
    const q = this.question();
    if (!q) return;

    this.timer.arreter();
    const correcte = i === q.indexBonneReponse;
    if (correcte) this.score.update(s => s + 1);

    this.reponses.update(r => [...r, { questionId: q.id, indexChoisi: i, correcte }]);
    this.choixFait.set(i);
    this.repondu.set(true);
  }

  suivant(): void {
    if (this.estDerniere()) {
      this.timer.arreter();
      this.termine.set(true);
      return;
    }
    this.index.update(i => i + 1);
    this.choixFait.set(null);
    this.repondu.set(false);
    this.timer.demarrer(this.quiz()!.tempsParQuestion);
  }

  estCorrect(i: number): boolean {
    return this.repondu() && i === this.question()?.indexBonneReponse;
  }

  estFaux(i: number): boolean {
    return this.repondu() && i === this.choixFait() && i !== this.question()?.indexBonneReponse;
  }
}
