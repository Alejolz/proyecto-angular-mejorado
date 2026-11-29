import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { AdminSessionService } from './admin-session.service';
import { redirectSignedInAdmin, requireAdminSession } from './admin-route.guards';

describe('admin route guards', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('redirects anonymous users to login with their requested route', () => {
    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() =>
      requireAdminSession({} as ActivatedRouteSnapshot, { url: '/admin/pos' } as RouterStateSnapshot),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.parseUrl(router.serializeUrl(result as UrlTree)).queryParams['returnUrl']).toBe('/admin/pos');
  });

  it('redirects an authenticated demo session away from the login page', () => {
    TestBed.inject(AdminSessionService).signIn('operador@saborverde.demo');
    const router = TestBed.inject(Router);
    const result = TestBed.runInInjectionContext(() =>
      redirectSignedInAdmin({} as ActivatedRouteSnapshot, { url: '/admin/login' } as RouterStateSnapshot),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/admin/menu');
  });
});
