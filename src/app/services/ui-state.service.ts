import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  readonly enEvaluation = signal<boolean>(false);

  demarrerEvaluation(): void {
    this.enEvaluation.set(true);
  }

  terminerEvaluation(): void {
    this.enEvaluation.set(false);
  }
}
