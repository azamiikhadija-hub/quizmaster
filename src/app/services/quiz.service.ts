import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Utilisateur } from '../shared/models/auth.model';
import { ModeQuiz, Quiz, Resultat } from '../shared/models/quiz.model';
import { estApogeeValide, normaliserApogee } from './auth.service';

const CLE_PERSO = 'qm_quizzes_custom';
const CLE_ASSIGNMENTS = 'qm_exam_assignments_v1';

@Injectable({ providedIn: 'root' })
export class QuizService {
  private http = inject(HttpClient);
  private charge = false;

  readonly quizzes = signal<Quiz[]>([]);
  readonly chargementEnCours = signal<boolean>(false);
  readonly dernierResultat = signal<Resultat | null>(null);
  readonly examAssignments = signal<Record<string, string[]>>(this.lireAssignments());

  charger(forcer = false): void {
    if (this.charge && !forcer) {
      return;
    }
    this.charge = true;
    this.chargementEnCours.set(true);
    const perso = this.lirePerso();

    this.http.get<Quiz[]>('assets/quiz.json').subscribe({
      next: (base) => {
        const idsVus = new Set<string>();
        const fusion: Quiz[] = [];
        for (const q of [...base, ...perso]) {
          if (!idsVus.has(q.id)) {
            idsVus.add(q.id);
            fusion.push(q);
          }
        }
        this.quizzes.set(fusion);
        this.chargementEnCours.set(false);
      },
      error: (err) => {
        console.error('Erreur chargement quiz.json', err);
        this.quizzes.set(perso);
        this.chargementEnCours.set(false);
      },
    });
  }

  getById(id: string): Quiz | undefined {
    return this.quizzes().find((q) => q.id === id);
  }

  estQuizPersonnalise(id: string): boolean {
    return this.lirePerso().some((q) => q.id === id);
  }

  genererIdUnique(prefix = 'qm'): string {
    const existingIds = new Set(this.quizzes().map((q) => q.id));
    let candidate = '';
    do {
      const uuid =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      candidate = `${prefix}-${uuid}`;
    } while (existingIds.has(candidate));
    return candidate;
  }

  ajouterQuiz(q: Quiz, apogeesExam: string[] = []): Quiz {
    const quizAvecId: Quiz = {
      ...q,
      id:
        q.id && !this.quizzes().some((existing) => existing.id === q.id)
          ? q.id
          : this.genererIdUnique(q.mode === 'exam' ? 'exam' : 'test'),
    };

    const perso = [...this.lirePerso(), quizAvecId];
    try {
      localStorage.setItem(CLE_PERSO, JSON.stringify(perso));
    } catch (e) {
      console.error('Sauvegarde impossible', e);
    }

    this.quizzes.update((liste) => [...liste, quizAvecId]);

    if (apogeesExam.length > 0) {
      this.assignerPlusieursEtudiantsExamen(quizAvecId.id, apogeesExam.join(','));
    }

    return quizAvecId;
  }

  supprimerQuiz(quizId: string): boolean {
    const perso = this.lirePerso();
    const next = perso.filter((q) => q.id !== quizId);
    if (next.length === perso.length) {
      return false;
    }
    try {
      localStorage.setItem(CLE_PERSO, JSON.stringify(next));
    } catch (e) {
      console.error('Suppression impossible', e);
      return false;
    }
    this.quizzes.update((liste) => liste.filter((q) => q.id !== quizId));
    this.viderAssignmentsExamen(quizId);
    return true;
  }

  getEtudiantsAssignes(quizId: string): string[] {
    return this.examAssignments()[quizId] ?? [];
  }

  estEtudiantAssigneExamen(quizId: string, apogee?: string | null): boolean {
    if (!apogee) {
      return false;
    }
    const clean = normaliserApogee(apogee);
    return this.getEtudiantsAssignes(quizId).includes(clean);
  }

  resoudreModePourUtilisateur(quizId: string, user: Utilisateur | null): ModeQuiz {
    if (user?.role === 'etudiant') {
      return this.estEtudiantAssigneExamen(quizId, user.apogee) ? 'exam' : 'test';
    }
    const quiz = this.getById(quizId);
    return quiz?.mode === 'exam' ? 'exam' : 'test';
  }

  assignerEtudiantExamen(quizId: string, apogee: string): { ok: boolean; raison?: 'invalide' | 'doublon' } {
    const clean = normaliserApogee(apogee);
    if (!estApogeeValide(clean)) {
      return { ok: false, raison: 'invalide' };
    }
    const current = this.getEtudiantsAssignes(quizId);
    if (current.includes(clean)) {
      return { ok: false, raison: 'doublon' };
    }
    this.sauvegarderAssignments({
      ...this.examAssignments(),
      [quizId]: [...current, clean],
    });
    return { ok: true };
  }

  assignerPlusieursEtudiantsExamen(
    quizId: string,
    rawInput: string,
  ): { ajoutes: string[]; invalides: string[] } {
    const tokens = rawInput
      .split(/[\s,;|\n]+/)
      .map((t) => normaliserApogee(t))
      .filter(Boolean);

    const ajoutes: string[] = [];
    const invalides: string[] = [];
    const setActuel = new Set(this.getEtudiantsAssignes(quizId));

    for (const token of tokens) {
      if (!estApogeeValide(token)) {
        invalides.push(token);
      } else if (!setActuel.has(token)) {
        setActuel.add(token);
        ajoutes.push(token);
      }
    }

    if (ajoutes.length > 0) {
      this.sauvegarderAssignments({
        ...this.examAssignments(),
        [quizId]: Array.from(setActuel),
      });
    }

    return { ajoutes, invalides };
  }

  retirerEtudiantExamen(quizId: string, apogee: string): void {
    const clean = normaliserApogee(apogee);
    const current = this.getEtudiantsAssignes(quizId);
    const next = current.filter((id) => id !== clean);
    const map = { ...this.examAssignments() };
    if (next.length === 0) {
      delete map[quizId];
    } else {
      map[quizId] = next;
    }
    this.sauvegarderAssignments(map);
  }

  viderAssignmentsExamen(quizId: string): void {
    const map = { ...this.examAssignments() };
    if (quizId in map) {
      delete map[quizId];
      this.sauvegarderAssignments(map);
    }
  }

  private sauvegarderAssignments(map: Record<string, string[]>): void {
    this.examAssignments.set(map);
    try {
      localStorage.setItem(CLE_ASSIGNMENTS, JSON.stringify(map));
    } catch (e) {
      console.error('Sauvegarde des affectations impossible', e);
    }
  }

  private lireAssignments(): Record<string, string[]> {
    try {
      const raw = localStorage.getItem(CLE_ASSIGNMENTS);
      if (!raw) {
        return {};
      }
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const cleanMap: Record<string, string[]> = {};
      for (const [quizId, list] of Object.entries(parsed)) {
        if (Array.isArray(list)) {
          cleanMap[quizId] = Array.from(
            new Set(list.map((v) => normaliserApogee(String(v))).filter((v) => estApogeeValide(v))),
          );
        }
      }
      return cleanMap;
    } catch {
      return {};
    }
  }

  private lirePerso(): Quiz[] {
    try {
      const raw = JSON.parse(localStorage.getItem(CLE_PERSO) ?? '[]');
      return Array.isArray(raw) ? (raw as Quiz[]) : [];
    } catch {
      return [];
    }
  }
}
