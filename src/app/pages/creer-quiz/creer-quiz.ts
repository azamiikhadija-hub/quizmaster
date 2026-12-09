import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Difficulte } from '../../shared/models/quiz.model';
import { QuestionForm } from './question-form/question-form';

@Component({
  imports: [ReactiveFormsModule, QuestionForm],
  selector: 'app-creer-quiz',
  styleUrl: './creer-quiz.scss',
  templateUrl: './creer-quiz.html',
})
export class CreerQuiz {
  private fb = inject(FormBuilder);
  private router = inject(Router);

  readonly difficultes: Difficulte[] = ['facile', 'moyen', 'difficile'];

  readonly form: FormGroup = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    categorie: ['', Validators.required],
    difficulte: ['facile' as Difficulte, Validators.required],
    questions: this.fb.array<FormGroup>([]),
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
    return this.fb.group({
      enonce: ['', Validators.required],
      choix: this.fb.array(
        Array.from({ length: 4 }, () => this.fb.control('', Validators.required)),
      ),
      indexBonneReponse: [null as number | null, Validators.required],
    });
  }

  ajouterQuestion(): void {
    this.questions.push(this.creerQuestion());
  }

  supprimerQuestion(index: number): void {
    this.questions.removeAt(index);
  }
}
