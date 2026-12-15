import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AdminSessionService } from '../admin/auth/admin-session.service';
import { Router } from '@angular/router';

describe('Website navigation', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter(routes)] }));

  it('opens the corporate home by default and preserves login and restaurant access', async () => {
    const harness = await RouterTestingHarness.create('/');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'Tú hiciste tu negocio para cocinar,',
    );
    expect(harness.routeNativeElement?.querySelector('a[href="/admin/login"]')).not.toBeNull();
    expect(harness.routeNativeElement?.querySelector('a[href="/r/sabor-verde"]')).not.toBeNull();
    await harness.navigateByUrl('/admin/login');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Iniciar sesión');
    expect(harness.routeNativeElement?.querySelector('a[href="/"]')?.textContent).toContain(
      'página principal',
    );
    await harness.navigateByUrl('/r/sabor-verde');
    expect(harness.routeNativeElement?.querySelector('.brand-copy strong')?.textContent).toContain(
      'Sabor Verde',
    );
  });

  it('shows the matching legal document when navigating between legal routes', async () => {
    const harness = await RouterTestingHarness.create('/privacidad');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(
      'Tratamiento de datos personales',
    );
    expect(harness.routeNativeElement?.textContent).toContain('Documento provisional');
    await harness.navigateByUrl('/terminos');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe('Términos de uso');
    await harness.navigateByUrl('/cookies');
    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toBe(
      'Cookies y tecnologías de terceros',
    );
  });

  it('rechecks the demo session when switching between administrative child routes', async () => {
    const session = TestBed.inject(AdminSessionService);
    session.signIn('qa@example.test');
    const harness = await RouterTestingHarness.create('/admin/menu');
    expect(harness.routeNativeElement?.querySelector('#admin-title')).not.toBeNull();
    session.signOut();
    await harness.navigateByUrl('/admin/pos');
    expect(TestBed.inject(Router).url).toContain('/admin/login?returnUrl=');
    expect(harness.routeNativeElement?.querySelector('#login-title')).not.toBeNull();
  });
});
