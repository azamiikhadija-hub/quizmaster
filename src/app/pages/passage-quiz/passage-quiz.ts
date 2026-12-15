import { Component, computed, DestroyRef, effect, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { AuthService } from '../../services/auth.service';
import { ClassementService } from '../../services/classement.service';
import { HistoriqueService } from '../../services/historique.service';
import { I18nService } from '../../services/i18n.service';
import { QuizService } from '../../services/quiz.service';
import { TimerService } from '../../services/timer.service';
import { UiStateService } from '../../services/ui-state.service';
import { BarreProgression } from '../../shared/barre-progression/barre-progression';
import { ModeQuiz, Question, Quiz, Reponse, Resultat } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-passage-quiz',
  standalone: true,
  imports: [RouterLink, BarreProgression, TranslatePipe],
  templateUrl: './passage-quiz.html',
  styleUrl: './passage-quiz.scss',
})
export class PassageQuiz implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly quizService = inject(QuizService);
  private readonly authService = inject(AuthService);
  private readonly historiqueService = inject(HistoriqueService);
  private readonly classementService = inject(ClassementService);
  private readonly uiState = inject(UiStateService);
  private readonly i18n = inject(I18nService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly timer = inject(TimerService);

  private readonly quizId = signal<string>('');
  private sessionInitialisee = false;
  private visibilityCleanup: (() => void) | null = null;

  readonly quiz = computed<Quiz | null>(() => {
    const id = this.quizId();
    return id ? (this.quizService.getById(id) ?? null) : null;
  });

  readonly mode = signal<ModeQuiz>('test');
  readonly indexActuel = signal<number>(0);
  readonly reponses = signal<Record<number, number | null>>({});
  readonly termine = signal<boolean>(false);
  readonly resultatFinal = signal<Resultat | null>(null);
  readonly incidentsAntiTriche = signal<number>(0);
  readonly alerteAntiTriche = signal<string>('');

  readonly estModeExam = computed(() => this.mode() === 'exam');
  readonly peutRevenirEnArriere = computed(() => !this.estModeExam() && this.indexActuel() > 0);
  readonly afficherFeedbackImmediat = computed(() => !this.estModeExam());

  readonly questionCourante = computed<Question | null>(() => {
    const qz = this.quiz();
    if (!qz) {
      return null;
    }
    return qz.questions[this.indexActuel()] ?? null;
  });

  readonly estDerniereQuestion = computed(() => {
    const qz = this.quiz();
    if (!qz) {
      return true;
    }
    return this.indexActuel() >= qz.questions.length - 1;
  });

  readonly reponseCourante = computed<number | null>(() => {
    const q = this.questionCourante();
    if (!q) {
      return null;
    }
    const val = this.reponses()[q.id];
    return val === undefined ? null : val;
  });

  readonly questionVerrouilleeTest = computed(() => {
    return !this.estModeExam() && this.reponseCourante() !== null;
  });

  constructor() {
    effect(() => {
      const qz = this.quiz();
      if (qz && !this.sessionInitialisee) {
        this.initialiserSession(qz);
      }
    });

    effect(() => {
      if (this.timer.expire() && !this.termine() && this.sessionInitialisee) {
        if (!this.questionVerrouilleeTest()) {
          this.avancerOuTerminerAuto();
        }
      }
    });

    this.destroyRef.onDestroy(() => {
      this.timer.arreter();
      this.uiState.terminerEvaluation();
      this.visibilityCleanup?.();
      this.visibilityCleanup = null;
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.quizId.set(id);
    this.quizService.charger();
  }

  private initialiserSession(qz: Quiz): void {
    this.sessionInitialisee = true;
    const resolvedMode = this.quizService.resoudreModePourUtilisateur(
      qz.id,
      this.authService.utilisateurActuel(),
    );
    this.mode.set(resolvedMode);
    this.uiState.demarrerEvaluation();
    this.demarrerTimerQuestion(qz);

    if (resolvedMode === 'exam') {
      const onVisibilityChange = () => {
        if (document.hidden && !this.termine() && this.quiz()) {
          this.gererChangementOnglet();
        }
      };
      document.addEventListener('visibilitychange', onVisibilityChange);
      this.visibilityCleanup = () => {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      };
    }
  }

  private demarrerTimerQuestion(qz: Quiz): void {
    const sec = qz.tempsParQuestion > 0 ? qz.tempsParQuestion : 20;
    this.timer.demarrer(sec);
  }

  private gererChangementOnglet(): void {
    this.incidentsAntiTriche.update((n) => n + 1);
    if (this.estDerniereQuestion()) {
      this.alerteAntiTriche.set(this.i18n.t('passage.antiCheatSubmitted'));
      this.terminerQuiz();
    } else {
      this.alerteAntiTriche.set(this.i18n.t('passage.antiCheatSkipped'));
      this.indexActuel.update((i) => i + 1);
      const qz = this.quiz();
      if (qz) {
        this.demarrerTimerQuestion(qz);
      }
    }
  }

  private avancerOuTerminerAuto(): void {
    if (this.estDerniereQuestion()) {
      this.terminerQuiz();
      return;
    }
    this.indexActuel.update((i) => i + 1);
    const qz = this.quiz();
    if (qz) {
      this.demarrerTimerQuestion(qz);
    }
  }

  choisirReponse(indexChoix: number): void {
    const q = this.questionCourante();
    if (!q || this.termine()) {
      return;
    }
    // En mode Test, la réponse est verrouillée après validation pour afficher la correction immédiate
    if (!this.estModeExam() && this.reponses()[q.id] !== undefined && this.reponses()[q.id] !== null) {
      return;
    }
    this.reponses.update((prev) => ({
      ...prev,
      [q.id]: indexChoix,
    }));

    if (!this.estModeExam()) {
      this.timer.arreter();
    }
  }

  questionPrecedente(): void {
    if (!this.peutRevenirEnArriere()) {
      return;
    }
    this.indexActuel.update((i) => Math.max(0, i - 1));
    const qz = this.quiz();
    if (qz && this.reponseCourante() === null) {
      this.demarrerTimerQuestion(qz);
    } else {
      this.timer.arreter();
    }
  }

  questionSuivante(): void {
    if (this.termine()) {
      return;
    }
    if (this.estDerniereQuestion()) {
      this.terminerQuiz();
      return;
    }
    this.indexActuel.update((i) => i + 1);
    const qz = this.quiz();
    if (qz && (this.estModeExam() || this.reponseCourante() === null)) {
      this.demarrerTimerQuestion(qz);
    } else {
      this.timer.arreter();
    }
  }

  quitterEvaluation(): void {
    this.timer.arreter();
    this.uiState.terminerEvaluation();
    this.visibilityCleanup?.();
    this.visibilityCleanup = null;
    void this.router.navigate(['/catalogue']);
  }

  recommencerTest(): void {
    const qz = this.quiz();
    if (!qz || this.estModeExam()) {
      return;
    }
    this.reponses.set({});
    this.indexActuel.set(0);
    this.resultatFinal.set(null);
    this.termine.set(false);
    this.alerteAntiTriche.set('');
    this.uiState.demarrerEvaluation();
    this.demarrerTimerQuestion(qz);
  }

  explicationQuestion(q: Question): string {
    if (q.explication && q.explication.trim().length > 0) {
      return q.explication;
    }
    const bonne = q.choix[q.indexBonneReponse] ?? '';
    return this.i18n.t('passage.defaultExplanation', { answer: bonne });
  }

  terminerQuiz(): void {
    const qz = this.quiz();
    if (!qz || this.termine()) {
      return;
    }

    this.timer.arreter();
    this.uiState.terminerEvaluation();
    this.visibilityCleanup?.();
    this.visibilityCleanup = null;

    const mapReponses = this.reponses();
    const details: Reponse[] = qz.questions.map((q) => {
      const choisi = mapReponses[q.id] ?? null;
      return {
        questionId: q.id,
        indexChoisi: choisi,
        correcte: choisi !== null && choisi === q.indexBonneReponse,
      };
    });

    const score = details.filter((r) => r.correcte).length;
    const total = qz.questions.length;
    const tauxReussite = total > 0 ? Math.round((score / total) * 100) : 0;

    const user = this.authService.utilisateurActuel();
    const pseudo = user?.apogee
      ? `${user.nom ?? 'Étudiant'} (${user.apogee})`
      : (user?.nom ?? user?.email ?? 'Participant');

    const resultat: Resultat = {
      id: this.quizService.genererIdUnique('res'),
      quizId: qz.id,
      quizTitre: qz.titre,
      mode: this.mode(),
      pseudo,
      apogee: user?.apogee,
      email: user?.email,
      score,
      total,
      tauxReussite,
      incidentsAntiTriche: this.incidentsAntiTriche(),
      date: new Date().toISOString(),
      reponses: details,
    };

    this.resultatFinal.set(resultat);
    this.termine.set(true);
    this.quizService.dernierResultat.set(resultat);
    this.historiqueService.ajouter(resultat);
    this.classementService.ajouter({
      quizId: qz.id,
      pseudo,
      score,
      total,
      date: resultat.date,
    });
  }
}
