import { Injectable, signal } from '@angular/core';
import { Resultat } from '../shared/models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class HistoriqueService {
  private readonly storageKey = 'qm_historique';
  private readonly maxItems = 10;

  readonly liste = signal<Resultat[]>(this.readInitial());

  private readInitial(): Resultat[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed.slice(0, this.maxItems) as Resultat[]) : [];
    } catch {
      return [];
    }
  }

  private persist(items: Resultat[]): void {
    const trimmed = items.slice(0, this.maxItems);
    this.liste.set(trimmed);
    localStorage.setItem(this.storageKey, JSON.stringify(trimmed));
  }

  ajouter(resultat: Resultat): void {
    this.persist([resultat, ...this.liste()]);
  }

  effacer(): void {
    this.persist([]);
  }
}