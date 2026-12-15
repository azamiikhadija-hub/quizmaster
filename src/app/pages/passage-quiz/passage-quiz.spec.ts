import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { QuizService } from '../../services/quiz.service';
import { UiStateService } from '../../services/ui-state.service';
import { PassageQuiz } from './passage-quiz';

describe('PassageQuiz', () => {
  let component: PassageQuiz;
  let fixture: ComponentFixture<PassageQuiz>;
  let quizService: QuizService;
  let authService: AuthService;
  let uiState: UiStateService;

  const setupWithQuiz = async (assignStudentExam: boolean) => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PassageQuiz],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: 'quiz-targeted-1' }),
              queryParamMap: convertToParamMap({}),
            },
          },
        },
      ],
    }).compileComponents();

    authService = TestBed.inject(AuthService);
    quizService = TestBed.inject(QuizService);
    uiState = TestBed.inject(UiStateService);

    authService.loginEtudiant('27003210', 'etudiant@etu.uae.ac.ma');
    quizService.ajouterQuiz(
      {
        id: 'quiz-targeted-1',
        titre: 'Évaluation Signals',
        categorie: 'Angular',
        difficulte: 'moyen',
        tempsParQuestion: 30,
        questions: [
          {
            id: 1,
            enonce: 'Q1',
            choix: ['A', 'B', 'C', 'D'],
            indexBonneReponse: 1,
            explication: 'B est la bonne réponse.',
          },
          {
            id: 2,
            enonce: 'Q2',
            choix: ['1', '2', '3', '4'],
            indexBonneReponse: 0,
            explication: '1 est la bonne réponse.',
          },
        ],
      },
      assignStudentExam ? ['27003210'] : [],
    );

    fixture = TestBed.createComponent(PassageQuiz);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  };

  afterEach(() => {
    fixture?.destroy();
    TestBed.resetTestingModule();
  });

  it('hides navbar during test and shows immediate explanation', async () => {
    await setupWithQuiz(false);
    expect(component.mode()).toBe('test');
    expect(uiState.enEvaluation()).toBe(true);
    expect(component.afficherFeedbackImmediat()).toBe(true);

    component.choisirReponse(1);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.feedback-explication')?.textContent).toContain(
      'B est la bonne réponse.',
    );

    component.terminerQuiz();
    expect(uiState.enEvaluation()).toBe(false);
  });

  it('runs in exam mode when student Apogée is targeted, prevents going back, and handles tab switch anti-cheat', async () => {
    await setupWithQuiz(true);
    expect(component.mode()).toBe('exam');
    expect(uiState.enEvaluation()).toBe(true);
    expect(component.afficherFeedbackImmediat()).toBe(false);
    expect(component.peutRevenirEnArriere()).toBe(false);

    // Simuler une perte de visibilité d'onglet sur Q1 -> passe automatiquement à Q2
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
    expect(component.indexActuel()).toBe(1);
    expect(component.incidentsAntiTriche()).toBe(1);

    // Simuler une perte de visibilité d'onglet sur la dernière question -> soumet l'examen
    document.dispatchEvent(new Event('visibilitychange'));
    expect(component.termine()).toBe(true);
    expect(uiState.enEvaluation()).toBe(false);
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
  });
});
