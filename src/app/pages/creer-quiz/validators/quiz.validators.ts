import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';

export function minQuestionsValidator(min = 5): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!(control instanceof FormArray)) {
      return null;
    }
    return control.length >= min
      ? null
      : { minQuestions: { required: min, actual: control.length } };
  };
}

export function questionValideValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const choixArray = control.get('choix') as FormArray | null;
    const indexBonneReponse = control.get('indexBonneReponse')?.value;

    if (!choixArray) {
      return null;
    }

    const valeurs = choixArray.controls.map((c) => String(c.value ?? '').trim());

    if (valeurs.some((v) => v.length === 0)) {
      return { choixVides: true };
    }

    const uniques = new Set(valeurs.map((v) => v.toLowerCase()));
    if (uniques.size !== valeurs.length) {
      return { choixDoublons: true };
    }

    if (
      indexBonneReponse === null ||
      indexBonneReponse === undefined ||
      indexBonneReponse < 0 ||
      indexBonneReponse >= valeurs.length
    ) {
      return { bonneReponseManquante: true };
    }

    return null;
  };
}
