import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '../../pipes/translate.pipe';
import {
  apogeeValidator,
  AuthService,
  emailInstitutionnelValidator,
} from '../../services/auth.service';
import { I18nService } from '../../services/i18n.service';
import { Role } from '../../shared/models/auth.model';

@Component({
  imports: [ReactiveFormsModule, RouterLink, TranslatePipe],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly i18n = inject(I18nService);

  readonly mode = signal<Role>('etudiant');
  readonly dedicatedProf = signal<boolean>(false);
  readonly erreurKey = signal<string>('');
  readonly infoBannerKey = signal<string>('');
  readonly showPassword = signal<boolean>(false);
  private returnUrl = '';

  readonly profForm = this.fb.group({
    email: ['', [Validators.required, emailInstitutionnelValidator()]],
    password: ['', [Validators.required, Validators.minLength(3)]],
  });

  readonly etudiantForm = this.fb.group({
    email: ['', [Validators.required, emailInstitutionnelValidator()]],
    apogee: ['', [Validators.required, apogeeValidator()]],
  });

  readonly estVueProf = computed(() => this.mode() === 'prof');

  ngOnInit(): void {
    const data = this.route.snapshot.data;
    const qp = this.route.snapshot.queryParamMap;

    const defaultRole: Role = data['defaultRole'] === 'prof' ? 'prof' : 'etudiant';
    const qpRole = qp.get('role');
    this.mode.set(qpRole === 'prof' || qpRole === 'etudiant' ? qpRole : defaultRole);
    this.dedicatedProf.set(Boolean(data['dedicatedProf']));
    this.returnUrl = qp.get('returnUrl') ?? '';

    if (qp.get('reason') === 'profRequired') {
      this.infoBannerKey.set('login.profRequiredNotice');
    }
  }

  changerMode(role: Role): void {
    this.mode.set(role);
    this.erreurKey.set('');
  }

  remplirDemoProf(): void {
    this.profForm.patchValue({
      email: 'prof@uae.ac.ma',
      password: '123',
    });
    this.erreurKey.set('');
  }

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  soumettreProf(): void {
    this.profForm.markAllAsTouched();
    if (this.profForm.invalid) {
      this.erreurKey.set('login.profValidationError');
      return;
    }

    const { email, password } = this.profForm.getRawValue();
    const ok = this.auth.loginProf(email ?? '', password ?? '');
    if (!ok) {
      this.erreurKey.set('login.profInvalidCredentials');
      return;
    }

    this.erreurKey.set('');
    const target = this.returnUrl && this.returnUrl.startsWith('/') ? this.returnUrl : '/creer';
    void this.router.navigateByUrl(target);
  }

  soumettreEtudiant(): void {
    this.etudiantForm.markAllAsTouched();
    if (this.etudiantForm.invalid) {
      this.erreurKey.set('login.studentValidationError');
      return;
    }

    const { apogee, email } = this.etudiantForm.getRawValue();
    const ok = this.auth.loginEtudiant(apogee ?? '', email ?? '');
    if (!ok) {
      this.erreurKey.set('login.studentInvalidCredentials');
      return;
    }

    this.erreurKey.set('');
    const safeReturn =
      this.returnUrl &&
      this.returnUrl.startsWith('/') &&
      !this.returnUrl.startsWith('/creer') &&
      !this.returnUrl.startsWith('/prof')
        ? this.returnUrl
        : '/catalogue';
    void this.router.navigateByUrl(safeReturn);
  }

  protected hasError(formName: 'prof' | 'etudiant', field: string): boolean {
    const form: FormGroup = formName === 'prof' ? this.profForm : this.etudiantForm;
    const ctrl = form.get(field);
    return Boolean(ctrl && ctrl.invalid && ctrl.touched);
  }

  protected t(key: string): string {
    return this.i18n.t(key);
  }
}
