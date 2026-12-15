import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CarteQuiz } from './carte-quiz';

describe('CarteQuiz', () => {
  let component: CarteQuiz;
  let fixture: ComponentFixture<CarteQuiz>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarteQuiz],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(CarteQuiz);
    fixture.componentRef.setInput('quiz', {
      id: 'quiz-test-1',
      titre: 'Test Quiz',
      categorie: 'Web',
      difficulte: 'facile',
      tempsParQuestion: 20,
      questions: [],
    });
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
