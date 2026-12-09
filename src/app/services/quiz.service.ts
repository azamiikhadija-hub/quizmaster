import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Quiz, Resultat } from '../shared/models/quiz.model';

const CLE_PERSO = 'qm_quizzes_custom';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private http = inject(HttpClient);

  quizzes = signal<Quiz[]>([]);
  dernierResultat = signal<Resultat | null>(null);

  charger(): void {
    const perso = this.lirePerso();
    this.http.get<Quiz[]>('assets/quiz.json').subscribe({
      next: base => this.quizzes.set([...base, ...perso]),
      error: err => {
        console.error('Erreur chargement quiz.json', err);
        this.quizzes.set(perso);
      }
    });
  }

  getById(id: string): Quiz | undefined {
    return this.quizzes().find(q => q.id === id);
  }

  ajouterQuiz(q: Quiz): void {
    const perso = [...this.lirePerso(), q];
    try {
      localStorage.setItem(CLE_PERSO, JSON.stringify(perso));
    } catch (e) {
      console.error('Sauvegarde impossible', e);
    }
    this.quizzes.update(liste => [...liste, q]);
  }

  private lirePerso(): Quiz[] {
    try {
      return JSON.parse(localStorage.getItem(CLE_PERSO) ?? '[]');
    } catch {
      return [];
    }
  }
}
