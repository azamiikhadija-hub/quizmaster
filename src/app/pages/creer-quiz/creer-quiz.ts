import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { QuizService } from '../../services/quiz.service';
import { Difficulte, Question, Quiz } from '../../shared/models/quiz.model';
import { QuestionForm } from './question-form/question-form';
import { minQuestionsValidator, questionValideValidator } from './validators/quiz.validators';

@Component({
  imports: [ReactiveFormsModule, QuestionForm],
  selector: 'app-creer-quiz',
  styleUrl: './creer-quiz.scss',
  templateUrl: './creer-quiz.html',
})
export class CreerQuiz {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private quizService = inject(QuizService);

  readonly difficultes: Difficulte[] = ['facile', 'moyen', 'difficile'];

  readonly form: FormGroup = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    categorie: ['', Validators.required],
    difficulte: ['facile' as Difficulte, Validators.required],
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

  creerQuestion(): FormGroup {
    return this.fb.group(
      {
        enonce: ['', Validators.required],
        choix: this.fb.array(
          Array.from({ length: 4 }, () => this.fb.control('', Validators.required)),
        ),
        indexBonneReponse: [null as number | null, Validators.required],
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
    this.form.markAllAsTouched();
    this.questions.controls.forEach((q) => q.markAllAsTouched());

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const questionsFormatees: Question[] = raw.questions.map(
      (q: { enonce: string; choix: string[]; indexBonneReponse: number }, idx: number) => ({
        id: idx + 1,
        enonce: String(q.enonce).trim(),
        choix: q.choix.map((c: string) => String(c).trim()),
        indexBonneReponse: Number(q.indexBonneReponse),
      }),
    );

    const nouveauQuiz: Quiz = {
      id: `custom-${Date.now()}`,
      titre: String(raw.titre).trim(),
      categorie: String(raw.categorie).trim(),
      difficulte: raw.difficulte as Difficulte,
      tempsParQuestion: 20,
      questions: questionsFormatees,
    };

    this.quizService.ajouterQuiz(nouveauQuiz);
    this.router.navigate(['/catalogue']);
  }
}
