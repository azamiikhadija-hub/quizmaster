export type { Role, Utilisateur } from './auth.model';

export type Difficulte = 'facile' | 'moyen' | 'difficile';
export type ModeQuiz = 'test' | 'exam';
export type Mode = ModeQuiz;

export interface Question {
  id: number;
  enonce: string;
  choix: string[]; // 4 choix
  indexBonneReponse: number;
  explication?: string;
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: Difficulte;
  mode?: ModeQuiz; // 'test' par défaut si non précisé
  tempsParQuestion: number; // défaut 20 secondes
  questions: Question[];
  creePar?: string;
}

export interface Reponse {
  questionId: number;
  indexChoisi: number | null;
  correcte: boolean;
}

export interface Resultat {
  id: string;
  quizId: string;
  quizTitre: string;
  mode?: ModeQuiz;
  pseudo: string;
  apogee?: string;
  email?: string;
  score: number;
  total: number;
  tauxReussite: number;
  incidentsAntiTriche?: number;
  date: string; // format ISO
  reponses: Reponse[];
}

export interface EntreeClassement {
  quizId: string;
  pseudo: string;
  score: number;
  total: number;
  date: string;
}
