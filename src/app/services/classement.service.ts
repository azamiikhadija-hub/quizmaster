import { Injectable } from '@angular/core';
import { EntreeClassement } from '../shared/models/quiz.model';

@Injectable({ providedIn: 'root' })
export class ClassementService {
  top5(quizId: string): EntreeClassement[] {
    return []; // TODO C4
  }

  ajouter(e: EntreeClassement): void {
    // TODO C4 : qm_classement
  }
}