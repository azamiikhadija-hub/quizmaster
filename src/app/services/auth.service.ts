import { computed, Injectable, signal } from '@angular/core';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Role, Utilisateur } from '../shared/models/auth.model';

const STORAGE_KEY = 'quizmaster_user_v1';
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
// Accepte les formats Apogée numériques standards et cohorte 2026-2027 (5 à 12 chiffres, non nul)
const APOGEE_REGEX = /^(?!0+$)\d{5,12}$/;

export function normaliserApogee(raw: string): string {
  return raw.trim().replace(/[\s\-/]+/g, '');
}

export function estApogeeValide(raw: string): boolean {
  const clean = normaliserApogee(raw);
  return APOGEE_REGEX.test(clean);
}

export function estEmailValide(raw: string): boolean {
  return EMAIL_REGEX.test(raw.trim().toLowerCase());
}

export function apogeeValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = String(control.value ?? '').trim();
    if (!val) {
      return null; // géré par Validators.required
    }
    return estApogeeValide(val) ? null : { apogeeInvalide: true };
  };
}

export function emailInstitutionnelValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = String(control.value ?? '').trim();
    if (!val) {
      return null;
    }
    return estEmailValide(val) ? null : { emailInvalide: true };
  };
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly utilisateurActuel = signal<Utilisateur | null>(this.chargerUtilisateur());
  readonly estConnecte = computed(() => this.utilisateurActuel() !== null);
  readonly estProf = computed(() => this.utilisateurActuel()?.role === 'prof');
  readonly estEtudiant = computed(() => this.utilisateurActuel()?.role === 'etudiant');
  readonly roleActuel = computed<Role | null>(() => this.utilisateurActuel()?.role ?? null);
  readonly apogeeActuel = computed<string | null>(() => this.utilisateurActuel()?.apogee ?? null);

  loginProf(email: string, password: string): boolean {
    const emailClean = email.trim().toLowerCase();
    const passClean = password.trim();

    if (!estEmailValide(emailClean) || passClean.length < 3) {
      return false;
    }

    const localPart = emailClean.split('@')[0] || 'Professeur';
    const nomFormate = localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    this.sauvegarder({
      role: 'prof',
      email: emailClean,
      nom: nomFormate || 'Professeur',
    });
    return true;
  }

  loginEtudiant(apogee: string, email: string): boolean {
    const apogeeClean = normaliserApogee(apogee);
    const emailClean = email.trim().toLowerCase();

    if (!estApogeeValide(apogeeClean) || !estEmailValide(emailClean)) {
      return false;
    }

    const localPart = emailClean.split('@')[0] || apogeeClean;
    const nomFormate = localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    this.sauvegarder({
      role: 'etudiant',
      apogee: apogeeClean,
      email: emailClean,
      nom: nomFormate || `Étudiant ${apogeeClean}`,
    });
    return true;
  }

  logout(): void {
    this.utilisateurActuel.set(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  private sauvegarder(user: Utilisateur): void {
    this.utilisateurActuel.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  private chargerUtilisateur(): Utilisateur | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Utilisateur;
      if (
        parsed &&
        (parsed.role === 'prof' || parsed.role === 'etudiant') &&
        typeof parsed.email === 'string' &&
        estEmailValide(parsed.email)
      ) {
        if (parsed.role === 'etudiant' && (!parsed.apogee || !estApogeeValide(parsed.apogee))) {
          return null;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }
}
