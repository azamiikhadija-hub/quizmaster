import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import { I18nService } from '../../services/i18n.service';
import { QuizService } from '../../services/quiz.service';
import { Quiz } from '../../shared/models/quiz.model';

@Component({
  selector: 'app-gestion-examens',
  standalone: true,
  imports: [FormsModule, RouterLink, TranslatePipe],
  templateUrl: './gestion-examens.html',
  styleUrl: './gestion-examens.scss',
})
export class GestionExamens implements OnInit {
  protected readonly quizService = inject(QuizService);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18nService);

  readonly filtreTexte = signal<string>('');
  readonly quizSelectionneId = signal<string>('');
  readonly saisieApogees = signal<string>('');
  readonly feedback = signal<{ type: 'ok' | 'err'; message: string } | null>(null);

  readonly quizzesFiltres = computed(() => {
    const q = this.filtreTexte().trim().toLowerCase();
    const liste = this.quizService.quizzes();
    if (!q) {
      return liste;
    }
    return liste.filter(
      (item) =>
        item.titre.toLowerCase().includes(q) ||
        item.categorie.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q),
    );
  });

  readonly quizSelectionne = computed<Quiz | null>(() => {
    const id = this.quizSelectionneId();
    if (id) {
      return this.quizService.getById(id) ?? null;
    }
    return this.quizzesFiltres()[0] ?? null;
  });

  readonly etudiantsAssignes = computed<string[]>(() => {
    const q = this.quizSelectionne();
    return q ? this.quizService.getEtudiantsAssignes(q.id) : [];
  });

  ngOnInit(): void {
    const createdId = this.route.snapshot.queryParamMap.get('created');
    const targetQuizId = this.route.snapshot.queryParamMap.get('quizId');
    if (createdId) {
      this.quizSelectionneId.set(createdId);
      this.feedback.set({
        type: 'ok',
        message: this.i18n.t('profExams.createdNotice'),
      });
    } else if (targetQuizId) {
      this.quizSelectionneId.set(targetQuizId);
    }
  }

  selectionnerQuiz(id: string): void {
    this.quizSelectionneId.set(id);
    this.feedback.set(null);
  }

  ajouterEtudiants(): void {
    const q = this.quizSelectionne();
    if (!q) {
      return;
    }
    const raw = this.saisieApogees().trim();
    if (!raw) {
      this.feedback.set({ type: 'err', message: this.i18n.t('profExams.emptyInputError') });
      return;
    }

    const res = this.quizService.assignerPlusieursEtudiantsExamen(q.id, raw);
    if (res.invalides.length > 0 && res.ajoutes.length === 0) {
      this.feedback.set({
        type: 'err',
        message: `${this.i18n.t('profExams.invalidIdsError')} : ${res.invalides.join(', ')}`,
      });
      return;
    }

    this.saisieApogees.set('');
    if (res.invalides.length > 0) {
      this.feedback.set({
        type: 'err',
        message: this.i18n.t('profExams.partialAddNotice', {
          added: res.ajoutes.length,
          invalid: res.invalides.join(', '),
        }),
      });
    } else if (res.ajoutes.length > 0) {
      this.feedback.set({
        type: 'ok',
        message: this.i18n.t('profExams.addedSuccess', { count: res.ajoutes.length }),
      });
    } else {
      this.feedback.set({
        type: 'ok',
        message: this.i18n.t('profExams.alreadyAssigned'),
      });
    }
  }

  retirerEtudiant(apogee: string): void {
    const q = this.quizSelectionne();
    if (!q) {
      return;
    }
    this.quizService.retirerEtudiantExamen(q.id, apogee);
    this.feedback.set(null);
  }

  viderListe(): void {
    const q = this.quizSelectionne();
    if (!q) {
      return;
    }
    this.quizService.viderAssignmentsExamen(q.id);
    this.feedback.set(null);
  }

  supprimerQuizPerso(quizId: string): void {
    if (this.quizService.supprimerQuiz(quizId)) {
      if (this.quizSelectionneId() === quizId) {
        this.quizSelectionneId.set('');
      }
      this.feedback.set({
        type: 'ok',
        message: this.i18n.t('profExams.quizDeleted'),
      });
    }
  }

  nombreAssignes(quizId: string): number {
    return this.quizService.getEtudiantsAssignes(quizId).length;
  }
}
