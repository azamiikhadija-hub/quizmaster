import { Component, signal, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '../../../pipes/translate.pipe';
import { LangueSelectorComponent } from '../langue-selector/langue-selector.component';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, LangueSelectorComponent],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  readonly menuOuvert = signal(false);
  readonly modeSombre = signal(localStorage.getItem('qm_theme') === 'dark');

  constructor() {
    document.documentElement.setAttribute('data-theme', this.modeSombre() ? 'dark' : 'light');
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
    document.documentElement.setAttribute('data-theme', theme);
  }
}