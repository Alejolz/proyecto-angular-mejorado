import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, minLength, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminSessionService } from './admin-session.service';

interface LoginCredentials {
  email: string;
  password: string;
}

const ADMIN_DESTINATIONS = new Set([
  'admin/menu',
  'admin/pos',
  'admin/couriers',
  'admin/settings',
  'admin/whatsapp',
  'admin/whatsapp/connection',
  'admin/whatsapp/messages',
  'admin/reports',
]);

@Component({
  imports: [FormField, FormRoot, RouterLink],
  selector: 'app-admin-login-page',
  styleUrl: './admin-login-page.component.css',
  templateUrl: './admin-login-page.component.html',
})
export class AdminLoginPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly session = inject(AdminSessionService);

  protected readonly credentials = signal<LoginCredentials>({ email: '', password: '' });
  protected readonly loginForm = form(
    this.credentials,
    (path) => {
      required(path.email, { message: 'Escribe tu correo electrónico.' });
      email(path.email, { message: 'Escribe un correo válido.' });
      required(path.password, { message: 'Escribe tu contraseña.' });
      minLength(path.password, 8, { message: 'La contraseña debe tener al menos 8 caracteres.' });
    },
    {
      submission: {
        action: async (field) => {
          this.session.signIn(field().value().email);
          field.password().reset('');
          await this.router.navigateByUrl(this.destination());
        },
      },
    },
  );

  protected destination(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (!returnUrl?.startsWith('/admin/')) return '/admin/menu';
    try {
      const tree = this.router.parseUrl(returnUrl);
      const primary = tree.root.children['primary'];
      const path = primary?.segments.map((segment) => segment.path).join('/');
      return path &&
        ADMIN_DESTINATIONS.has(path) &&
        Object.keys(tree.root.children).length === 1 &&
        Object.keys(primary.children).length === 0
        ? this.router.serializeUrl(tree)
        : '/admin/menu';
    } catch {
      return '/admin/menu';
    }
  }
}
