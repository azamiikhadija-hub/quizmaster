import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { profGuard } from './guards/prof.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/accueil/accueil').then((m) => m.Accueil),
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    data: { defaultRole: 'etudiant', dedicatedProf: false },
  },
  {
    path: 'login/prof',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    data: { defaultRole: 'prof', dedicatedProf: true },
  },
  {
    path: 'login/etudiant',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    data: { defaultRole: 'etudiant', dedicatedProf: false },
  },
  {
    path: 'catalogue',
    loadComponent: () => import('./pages/catalogue/catalogue').then((m) => m.Catalogue),
  },
  {
    path: 'creer',
    canActivate: [profGuard],
    loadComponent: () => import('./pages/creer-quiz/creer-quiz').then((m) => m.CreerQuiz),
  },
  {
    path: 'prof/examens',
    canActivate: [profGuard],
    loadComponent: () =>
      import('./pages/gestion-examens/gestion-examens').then((m) => m.GestionExamens),
  },
  {
    path: 'quiz/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/passage-quiz/passage-quiz').then((m) => m.PassageQuiz),
  },
  {
    path: 'resultats',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/resultats/resultats.component').then((m) => m.ResultatsComponent),
  },
  {
    path: 'historique',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/historique/historique.component').then((m) => m.HistoriqueComponent),
  },
  { path: '**', redirectTo: '' },
];
