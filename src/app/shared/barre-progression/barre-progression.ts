import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-barre-progression',
  imports: [],
  templateUrl: './barre-progression.html',
  styleUrl: './barre-progression.scss'
})
export class BarreProgression {
  valeur = input.required<number>();
  max = input.required<number>();

  pourcentage = computed(() => {
    const m = this.max();
    return m > 0 ? Math.min(100, Math.round((this.valeur() / m) * 100)) : 0;
  });
}