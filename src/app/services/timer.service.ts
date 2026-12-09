import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimerService {
  tempsRestant = signal(0);
  expire = signal(false);

  demarrer(sec: number): void {
    // TODO A5
  }

  arreter(): void {
    // TODO A5
  }
}