import { DOCUMENT } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { AuthService } from '../../../services/auth.service';
import { LangueSelectorComponent } from '../langue-selector/langue-selector.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, LangueSelectorComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly menuOuvert = signal(false);
  readonly modeSombre = signal(localStorage.getItem('qm_theme') === 'dark');

  constructor() {
    this.document.documentElement.setAttribute(
      'data-theme',
      this.modeSombre() ? 'dark' : 'light',
    );
  }

  toggleMenu(): void {
    this.menuOuvert.update((v) => !v);
  }

  fermerMenu(): void {
    this.menuOuvert.set(false);
  }

  toggleTheme(): void {
    const next = !this.modeSombre();
    this.modeSombre.set(next);
    const theme = next ? 'dark' : 'light';
    localStorage.setItem('qm_theme', theme);
    this.document.documentElement.setAttribute('data-theme', theme);
  }

  seDeconnecter(): void {
    this.auth.logout();
    this.fermerMenu();
    void this.router.navigate(['/login']);
  }
}
