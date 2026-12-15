export type Difficulte = 'facile' | 'moyen' | 'difficile';
export type Mode = 'test' | 'examen';
export type Role = 'etudiant' | 'professeur';

export interface Question {
  id: number;
  enonce: string;
  choix: string[]; // 4 choix
  indexBonneReponse: number;
  explication?: string; // justification de la bonne réponse
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: Difficulte;
  tempsParQuestion: number; // defaut 20 secondes
  mode?: Mode; // 'test' par défaut
  questions: Question[];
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
  pseudo: string;
  score: number;
  total: number;
  tauxReussite: number;
  date: string; // format ISO
  reponses: Reponse[];
  mode?: Mode;
  apogee?: string;
}

export interface EntreeClassement {
  quizId: string;
  pseudo: string;
  score: number;
  total: number;
  date: string;
}

export interface Utilisateur {
  role: Role;
  email: string;
  apogee?: string; // seulement pour l'étudiant
  nom?: string;
}