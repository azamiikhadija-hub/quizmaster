import { Injectable, signal } from '@angular/core';
import { Quiz, Resultat } from '../shared/models/quiz.model';

@Injectable({ providedIn: 'root' })
export class QuizService {
  quizzes = signal<Quiz[]>([]);
  dernierResultat = signal<Resultat | null>(null);

  charger(): void {
    // TODO A4 : HttpClient -> assets/quiz.json + quiz perso du localStorage
  }

  getById(id: string): Quiz | undefined {
    return this.quizzes().find(q => q.id === id);
  }

  ajouterQuiz(q: Quiz): void {
    // TODO A4 : ajouter + sauvegarder dans qm_quizzes_custom
  }
}