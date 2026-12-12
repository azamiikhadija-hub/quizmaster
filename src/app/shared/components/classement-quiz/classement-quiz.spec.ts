import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClassementQuiz } from './classement-quiz';

describe('ClassementQuiz', () => {
  let component: ClassementQuiz;
  let fixture: ComponentFixture<ClassementQuiz>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClassementQuiz],
    }).compileComponents();

    fixture = TestBed.createComponent(ClassementQuiz);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
