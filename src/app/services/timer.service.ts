import { Injectable, effect, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TimerService {
  tempsRestant = signal(0);
  expire = signal(false);

  private actif = signal(false);
  private session = signal(0);

  constructor() {
    effect((onCleanup) => {
      this.session(); // relance l'effet à chaque nouveau démarrage
      if (!this.actif()) return;

      const id = setInterval(() => {
        const t = this.tempsRestant() - 1;
        this.tempsRestant.set(t);
        if (t <= 0) {
          this.expire.set(true);
          this.actif.set(false);
        }
      }, 1000);

      onCleanup(() => clearInterval(id));
    });
  }

  demarrer(sec: number): void {
    this.tempsRestant.set(sec);
    this.expire.set(false);
    this.actif.set(true);
    this.session.update(n => n + 1);
  }

  arreter(): void {
    this.actif.set(false);
  }
}