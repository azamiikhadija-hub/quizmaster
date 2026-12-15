import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarreProgression } from './barre-progression';

describe('BarreProgression', () => {
  let component: BarreProgression;
  let fixture: ComponentFixture<BarreProgression>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BarreProgression],
    }).compileComponents();

    fixture = TestBed.createComponent(BarreProgression);
    fixture.componentRef.setInput('valeur', 2);
    fixture.componentRef.setInput('max', 5);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(component.pourcentage()).toBe(40);
  });
});
