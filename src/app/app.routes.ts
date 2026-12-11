import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/accueil/accueil').then(m => m.Accueil)
  },
  {
    path: 'catalogue',
    loadComponent: () => import('./pages/catalogue/catalogue').then(m => m.Catalogue)
  },
  {
    path: 'creer',
    loadComponent: () => import('./pages/creer-quiz/creer-quiz').then(m => m.CreerQuiz)
  },
  {
    path: 'quiz/:id',
    loadComponent: () => import('./pages/passage-quiz/passage-quiz').then(m => m.PassageQuiz)
  },
  {
    path: 'resultats',
    loadComponent: () => import('./pages/resultats/resultats.component').then(m => m.ResultatsComponent)
  },
  {
    path: 'historique',
    loadComponent: () => import('./pages/historique/historique.component').then(m => m.HistoriqueComponent)
  },
  { path: '**', redirectTo: '' }
];