import { TestBed } from '@angular/core/testing';
import { AuthService, estApogeeValide } from './auth.service';

describe('AuthService & Apogée 2026-2027 validation', () => {
  let service: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('accepts 2026-2027 cohort and standard numeric Apogée formats', () => {
    expect(estApogeeValide('26014589')).toBe(true);
    expect(estApogeeValide('27003210')).toBe(true);
    expect(estApogeeValide('202601234')).toBe(true);
    expect(estApogeeValide('2027-00123')).toBe(true);
    expect(estApogeeValide('22014589')).toBe(true);
    expect(estApogeeValide('190012')).toBe(true);
  });

  it('rejects empty or invalid Apogée values', () => {
    expect(estApogeeValide('')).toBe(false);
    expect(estApogeeValide('   ')).toBe(false);
    expect(estApogeeValide('000000')).toBe(false);
    expect(estApogeeValide('123')).toBe(false);
    expect(estApogeeValide('26AB4589')).toBe(false);
  });

  it('authenticates professor and student with strictly separated roles', () => {
    expect(service.loginProf('prof@uae.ac.ma', '123')).toBe(true);
    expect(service.estProf()).toBe(true);
    expect(service.estEtudiant()).toBe(false);

    expect(service.loginEtudiant('27003210', 'student@etu.uae.ac.ma')).toBe(true);
    expect(service.estProf()).toBe(false);
    expect(service.estEtudiant()).toBe(true);
    expect(service.apogeeActuel()).toBe('27003210');
  });
});
