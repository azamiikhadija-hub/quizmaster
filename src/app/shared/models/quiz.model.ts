export type Difficulte = 'facile' | 'moyen' | 'difficile';

export interface Question {
  id: number;
  enonce: string;
  choix: string[]; // 4 choix
  indexBonneReponse: number;
}

export interface Quiz {
  id: string;
  titre: string;
  categorie: string;
  difficulte: Difficulte;
  tempsParQuestion: number; // defaut 20 secondes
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
}

export interface EntreeClassement {
  quizId: string;
  pseudo: string;
  score: number;
  total: number;
  date: string;
}