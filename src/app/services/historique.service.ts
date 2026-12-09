import { Injectable, signal } from '@angular/core';
import { Resultat } from '../shared/models/quiz.model';

@Injectable({ providedIn: 'root' })
export class HistoriqueService {
  liste = signal<Resultat[]>([]);

  ajouter(r: Resultat): void {
    // TODO D6 : 10 max, qm_historique
  }

  effacer(): void {
    // TODO D6
  }
}