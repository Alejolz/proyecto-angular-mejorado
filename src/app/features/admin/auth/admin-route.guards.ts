import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminSessionService } from './admin-session.service';

export const requireAdminSession: CanActivateFn = (_route, state) => {
  const session = inject(AdminSessionService);
  if (session.isAuthenticated()) return true;

  return inject(Router).createUrlTree(['/admin/login'], {
    queryParams: { returnUrl: state.url },
  });
};

export const redirectSignedInAdmin: CanActivateFn = () => {
  const session = inject(AdminSessionService);
  return session.isAuthenticated()
    ? inject(Router).createUrlTree(['/admin/menu'])
    : true;
};
