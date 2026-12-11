import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HistoriqueService } from '../../services/historique.service';
import { TranslatePipe } from '../../pipes/translate.pipe';

@Component({
  selector: 'app-historique',
  standalone: true,
  imports: [DatePipe, TranslatePipe],
  templateUrl: './historique.component.html',
  styleUrl: './historique.component.scss'
})
export class HistoriqueComponent {
  readonly historiqueService = inject(HistoriqueService);

  effacerTout(): void {
    this.historiqueService.effacer();
  }
}