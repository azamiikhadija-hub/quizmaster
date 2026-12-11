import { Component, input, output } from '@angular/core';
import { FormArray, FormGroup, ReactiveFormsModule } from '@angular/forms';
// TODO: vérifie le chemin exact vers translate.pipe.ts (ex: '../../../pipes/translate.pipe' ou '../../../shared/pipes/translate.pipe')
import { TranslatePipe } from '../../../pipes/translate.pipe';

@Component({
  selector: 'app-question-form',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './question-form.html',
  styleUrl: './question-form.scss',
})
export class QuestionForm {
  readonly group = input.required<FormGroup>();
  readonly numero = input.required<number>();
  readonly supprimer = output<void>();

  get choix(): FormArray {
    return this.group().get('choix') as FormArray;
  }

  estChoisi(index: number): boolean {
    return this.group().get('indexBonneReponse')?.value === index;
  }

  choisir(index: number): void {
    const ctrl = this.group().get('indexBonneReponse');
    ctrl?.setValue(index);
    ctrl?.markAsTouched();
  }
}
