import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { AuthService, estApogeeValide, normaliserApogee } from '../../services/auth.service';
import { QuizService } from '../../services/quiz.service';
import { Difficulte, ModeQuiz, Question, Quiz } from '../../shared/models/quiz.model';
import { QuestionForm } from './question-form/question-form';
import { minQuestionsValidator, questionValideValidator } from './validators/quiz.validators';

@Component({
  imports: [ReactiveFormsModule, RouterLink, QuestionForm, TranslatePipe],
  selector: 'app-creer-quiz',
  styleUrl: './creer-quiz.scss',
  templateUrl: './creer-quiz.html',
})
export class CreerQuiz {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly quizService = inject(QuizService);
  private readonly authService = inject(AuthService);

  readonly difficultes: Difficulte[] = ['facile', 'moyen', 'difficile'];
  readonly modes: ModeQuiz[] = ['test', 'exam'];
  readonly apogeesInvalides = signal<string[]>([]);

  readonly form: FormGroup = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    categorie: ['', Validators.required],
    difficulte: ['facile' as Difficulte, Validators.required],
    mode: ['test' as ModeQuiz, Validators.required],
    tempsParQuestion: [20, [Validators.required, Validators.min(5), Validators.max(300)]],
    apogeesExam: [''],
    questions: this.fb.array<FormGroup>([], [minQuestionsValidator(5)]),
  });

  constructor() {
    for (let i = 0; i < 5; i++) {
      this.ajouterQuestion();
    }
  }

  get questions(): FormArray<FormGroup> {
    return this.form.get('questions') as FormArray<FormGroup>;
  }

  get modeSelectionne(): ModeQuiz {
    return (this.form.get('mode')?.value as ModeQuiz) ?? 'test';
  }

  creerQuestion(): FormGroup {
    return this.fb.group(
      {
        enonce: ['', Validators.required],
        choix: this.fb.array(
          Array.from({ length: 4 }, () => this.fb.control('', Validators.required)),
        ),
        indexBonneReponse: [null as number | null, Validators.required],
        explication: [''],
      },
      { validators: [questionValideValidator()] },
    );
  }

  ajouterQuestion(): void {
    this.questions.push(this.creerQuestion());
  }

  supprimerQuestion(index: number): void {
    this.questions.removeAt(index);
  }

  enregistrerQuiz(): void {
    if (!this.authService.estProf()) {
      void this.router.navigate(['/login/prof']);
      return;
    }

    this.form.markAllAsTouched();
    this.questions.controls.forEach((q) => q.markAllAsTouched());

    const raw = this.form.getRawValue();
    const tokens = String(raw.apogeesExam ?? '')
      .split(/[\s,;|\n]+/)
      .map((t) => normaliserApogee(t))
      .filter(Boolean);
    const invalides = tokens.filter((t) => !estApogeeValide(t));
    this.apogeesInvalides.set(invalides);

    if (this.form.invalid || invalides.length > 0) {
      return;
    }

    const modeQuiz: ModeQuiz = raw.mode === 'exam' ? 'exam' : 'test';
    const questionsFormatees: Question[] = raw.questions.map(
      (
        q: { enonce: string; choix: string[]; indexBonneReponse: number; explication?: string },
        idx: number,
      ) => ({
        id: idx + 1,
        enonce: String(q.enonce).trim(),
        choix: q.choix.map((c: string) => String(c).trim()),
        indexBonneReponse: Number(q.indexBonneReponse),
        explication: String(q.explication ?? '').trim() || undefined,
      }),
    );

    const nouveauQuiz: Quiz = {
      id: this.quizService.genererIdUnique(modeQuiz),
      titre: String(raw.titre).trim(),
      categorie: String(raw.categorie).trim(),
      difficulte: raw.difficulte as Difficulte,
      mode: modeQuiz,
      tempsParQuestion: Number(raw.tempsParQuestion) || 20,
      questions: questionsFormatees,
      creePar: this.authService.utilisateurActuel()?.email,
    };

    const apogeesValides = Array.from(new Set(tokens));
    this.quizService.ajouterQuiz(nouveauQuiz, apogeesValides);
    void this.router.navigate(['/prof/examens'], {
      queryParams: { created: nouveauQuiz.id },
    });
  }
}
