import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export const publicGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    const role = authService.getUserRole();
    const normalizedRole = role?.replace(/^ROLE_/, '') ?? '';

    if (normalizedRole === 'CLIENT') {
      router.navigate(['/client/citas']);
    } else if (normalizedRole === 'ADMIN') {
      router.navigate(['/admin/dashboard']);
    } else if (normalizedRole === 'VET') {
      router.navigate(['/vet/dashboard']);
    } else if (normalizedRole === 'RECEPTIONIST') {
      router.navigate(['/recepcionist/dashboard']);
    } else {
      router.navigate(['/']);
    }
    
    return false;
  }

  return true;
};
