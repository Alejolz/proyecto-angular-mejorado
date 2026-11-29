import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { AdminLoginPageComponent } from './admin-login-page.component';
import { AdminSessionService } from './admin-session.service';

@Component({ template: '' })
class AdminLoginDestinationComponent {}

describe('AdminLoginPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLoginPageComponent],
      providers: [
        provideRouter([{ path: 'admin/menu', component: AdminLoginDestinationComponent }]),
      ],
    }).compileComponents();
  });

  it('renders an accessible email and password login form', async () => {
    const fixture = TestBed.createComponent(AdminLoginPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#login-title')?.textContent).toContain('Iniciar sesión');
    expect(compiled.querySelector('input[autocomplete="username"]')).not.toBeNull();
    expect(compiled.querySelector('input[autocomplete="current-password"]')).not.toBeNull();
    expect(compiled.querySelector('.login-demo-note')?.textContent).toContain(
      'No se verifica identidad',
    );
  });

  it('opens a demo session and navigates to the requested admin page', async () => {
    const fixture = TestBed.createComponent(AdminLoginPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const email = compiled.querySelector<HTMLInputElement>('#admin-email');
    const password = compiled.querySelector<HTMLInputElement>('#admin-password');
    const form = compiled.querySelector<HTMLFormElement>('form');

    if (!email || !password || !form) throw new Error('Login form controls not found');
    email.value = 'admin@example.test';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    password.value = 'DemoPass123';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(TestBed.inject(AdminSessionService).isAuthenticated()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/admin/menu');
  });

  it.each([
    'https://example.test',
    '//example.test',
    '/admin/login',
    '/admin/missing',
    '/admin/menu(aux:other)',
  ])('falls back safely for an invalid return URL %s', async (returnUrl) => {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: { snapshot: { queryParamMap: convertToParamMap({ returnUrl }) } },
    });
    const fixture = TestBed.createComponent(AdminLoginPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    for (const [id, value] of [
      ['admin-email', 'qa@example.test'],
      ['admin-password', 'Ficticio123'],
    ]) {
      const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    page
      .querySelector<HTMLFormElement>('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/admin/menu');
    expect(page.querySelector<HTMLInputElement>('#admin-password')!.value).toBe('');
  });
});
