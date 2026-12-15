import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const profGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.estProf()) {
    return true;
  }

  return router.createUrlTree(['/login/prof'], {
    queryParams: { returnUrl: state.url, reason: 'profRequired' },
  });
};
