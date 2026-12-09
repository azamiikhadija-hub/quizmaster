# QuizMaster

Application web de quiz en Angular (standalone, signals), sans backend.
Mini-projet M234, EST Tétouan, S3, 2026-2027.

## Fonctionnalités

- Catalogue de quiz (catégorie, difficulté)
- Création de quiz (formulaire réactif avec FormArray et validators personnalisés)
- Passage du quiz avec chronomètre, correction vert/rouge et barre de progression
- Résultats, historique (10 dernières parties) et classement top 5 par quiz
- Interface en 3 langues (arabe, français, anglais) avec RTL
- Responsive (dès 320 px)

## Technologies

Angular, TypeScript strict, SCSS, signals (`signal`, `computed`, `effect`), routes lazy-loaded, `localStorage`.

## Installation

```bash
git clone https://github.com/azamiikhadija-hub/quizmaster
cd quizmaster
git checkout develop
npm install
ng serve
```

L'application est disponible sur `http://localhost:4200`.

## Structure

- `src/app/pages/` : pages (accueil, catalogue, creer-quiz, passage-quiz, resultats, historique)
- `src/app/shared/` : modèles et composants partagés
- `src/app/services/` : QuizService, TimerService, I18nService, HistoriqueService, ClassementService
- `src/assets/quiz.json` : quiz initiaux
- `src/assets/i18n/` : traductions ar, fr, en

## Équipe

| Membre | Rôle |
|---|---|
| A (Khadija Alazami) | Chef de projet, noyau, passage du quiz |
| B (Khadija Bouikhri) | Création de quiz et données |
| C (Hajar Aouni) | Accueil, catalogue, classement |
| D (Joumaa Errahli) | i18n, navbar, résultats, historique |

## Workflow Git

Branches `main` (stable) et `develop` (intégration). Chaque membre travaille sur sa branche `feature/...` et ouvre une Pull Request vers `develop`.