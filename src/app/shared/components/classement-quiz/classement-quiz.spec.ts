import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClassementQuiz } from './classement-quiz';

describe('ClassementQuiz', () => {
  let component: ClassementQuiz;
  let fixture: ComponentFixture<ClassementQuiz>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassementQuiz],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(ClassementQuiz);
    fixture.componentRef.setInput('quizId', 'quiz-web-1');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
