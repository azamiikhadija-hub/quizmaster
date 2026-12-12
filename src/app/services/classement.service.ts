import { Injectable } from '@angular/core';
import { EntreeClassement } from '../shared/models/quiz.model';

const CLE = 'qm_classement';

@Injectable({ providedIn: 'root' })
export class ClassementService {
  top5(quizId: string): EntreeClassement[] {
    return this.lireTout()
      .filter(e => e.quizId === quizId)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  ajouter(e: EntreeClassement): void {
    const liste = [...this.lireTout(), e];
    try {
      localStorage.setItem(CLE, JSON.stringify(liste));
    } catch (err) {
      console.error('Sauvegarde du classement impossible', err);
    }
  }

  private lireTout(): EntreeClassement[] {
    try {
      return JSON.parse(localStorage.getItem(CLE) ?? '[]');
    } catch {
      return [];
    }
  }
}