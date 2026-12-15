export type Role = 'prof' | 'etudiant';

export interface Utilisateur {
  role: Role;
  email: string;
  apogee?: string;
  nom?: string;
}
