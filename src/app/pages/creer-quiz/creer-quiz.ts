import { Component, inject } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
// TODO: vérifie le chemin exact vers translate.pipe.ts (ex: '../../pipes/translate.pipe' ou '../../shared/pipes/translate.pipe')
import { TranslatePipe } from '../../pipes/translate.pipe';
import { QuizService } from '../../services/quiz.service';
import { Difficulte, Question, Quiz } from '../../shared/models/quiz.model';
import { QuestionForm } from './question-form/question-form';
import { minQuestionsValidator, questionValideValidator } from './validators/quiz.validators';

@Component({
  imports: [ReactiveFormsModule, QuestionForm, TranslatePipe],
  selector: 'app-creer-quiz',
  styleUrl: './creer-quiz.scss',
  templateUrl: './creer-quiz.html',
})
export class CreerQuiz {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private quizService = inject(QuizService);

  readonly difficultes: Difficulte[] = ['facile', 'moyen', 'difficile'];
  importError = '';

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

  exporterJson(): void {
    const raw = this.form.getRawValue();
    const exportData = {
      titre: String(raw.titre ?? '').trim(),
      categorie: String(raw.categorie ?? '').trim(),
      difficulte: (raw.difficulte as Difficulte) ?? 'facile',
      tempsParQuestion: 20,
      questions: (raw.questions ?? []).map(
        (q: { enonce?: string; choix?: string[]; indexBonneReponse?: number | null }, idx: number) => ({
          id: idx + 1,
          enonce: String(q.enonce ?? '').trim(),
          choix: Array.from({ length: 4 }, (_, i) => String(q.choix?.[i] ?? '').trim()),
          indexBonneReponse:
            q.indexBonneReponse === null || q.indexBonneReponse === undefined
              ? null
              : Number(q.indexBonneReponse),
        }),
      ),
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slug = (exportData.titre || 'quiz')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.href = url;
    link.download = `${slug || 'quiz'}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importerJson(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.importError = '';
    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result ?? ''));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.questions)) {
          throw new Error('Format JSON invalide');
        }

        const diff: Difficulte = this.difficultes.includes(parsed.difficulte)
          ? parsed.difficulte
          : 'facile';

        this.form.patchValue({
          titre: String(parsed.titre ?? ''),
          categorie: String(parsed.categorie ?? ''),
          difficulte: diff,
        });

        this.questions.clear();

        for (const q of parsed.questions) {
          const questionGroup = this.creerQuestion();
          const choixArray = questionGroup.get('choix') as FormArray;

          questionGroup.patchValue({
            enonce: String(q?.enonce ?? ''),
            indexBonneReponse:
              typeof q?.indexBonneReponse === 'number' &&
              q.indexBonneReponse >= 0 &&
              q.indexBonneReponse <= 3
                ? q.indexBonneReponse
                : null,
          });

          for (let i = 0; i < 4; i++) {
            choixArray.at(i)?.setValue(String(q?.choix?.[i] ?? ''));
          }

          this.questions.push(questionGroup);
        }

        this.form.markAsDirty();
      } catch {
        this.importError = 'Fichier JSON invalide.';
      } finally {
        input.value = '';
      }
    };

    reader.readAsText(file);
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
