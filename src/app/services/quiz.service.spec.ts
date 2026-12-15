import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { QuizService } from './quiz.service';

describe('QuizService', () => {
  let service: QuizService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(QuizService);
  });

  it('generates collision-free unique quiz IDs', () => {
    const id1 = service.genererIdUnique('exam');
    const id2 = service.genererIdUnique('exam');
    expect(id1).not.toBe(id2);
  });

  it('resolves exam mode only for student Apogée IDs targeted by professor', () => {
    const created = service.ajouterQuiz(
      {
        id: '',
        titre: 'Examen Angular',
        categorie: 'Frontend',
        difficulte: 'moyen',
        mode: 'exam',
        tempsParQuestion: 20,
        questions: [],
      },
      ['26014589', '27003210'],
    );

    expect(
      service.resoudreModePourUtilisateur(created.id, {
        role: 'etudiant',
        email: 'a@etu.uae.ac.ma',
        apogee: '27003210',
      }),
    ).toBe('exam');

    expect(
      service.resoudreModePourUtilisateur(created.id, {
        role: 'etudiant',
        email: 'b@etu.uae.ac.ma',
        apogee: '24009999',
      }),
    ).toBe('test');
  });
});
