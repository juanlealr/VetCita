import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const expectedRoles = route.data?.['roles'] as Array<string>;

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  const userRole = authService.getUserRole();
  const normalizedRole = userRole?.replace(/^ROLE_/, '') ?? '';
  const roleIsAllowed = expectedRoles?.some((role) => role === userRole || role === normalizedRole);

  if (!userRole || !roleIsAllowed) {
    if (normalizedRole === 'CLIENT') router.navigate(['/client']);
    else if (normalizedRole === 'ADMIN') router.navigate(['/admin']);
    else if (normalizedRole === 'RECEPTIONIST') router.navigate(['/recepcionist/dashboard']);
    else router.navigate(['/']);
    return false;
  }
  return true;
};