import { DOCUMENT } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AdminSessionService } from '../auth/admin-session.service';

interface AdminNavigationLink {
  label: string;
  route: string;
  symbol: string;
}

interface AdminNavigationGroup {
  label: string;
  links: AdminNavigationLink[];
}

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, CdkTrapFocus],
  selector: 'app-admin-layout',
  styleUrl: './admin-layout.component.css',
  templateUrl: './admin-layout.component.html',
  host: { '(keydown.escape)': 'closeMobileNavigation()' },
})
export class AdminLayoutComponent {
  private readonly router = inject(Router);
  private readonly session = inject(AdminSessionService);
  private readonly document = inject(DOCUMENT);
  protected readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 760px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected readonly userEmail = this.session.userEmail;
  protected readonly mobileNavigationOpen = signal(false);
  protected readonly navigationGroups: AdminNavigationGroup[] = [
    {
      label: 'OPERACIÓN',
      links: [
        { label: 'Pedidos y POS', route: '/admin/pos', symbol: '▦' },
        { label: 'Domiciliarios', route: '/admin/couriers', symbol: '⇢' },
      ],
    },
    {
      label: 'RESTAURANTE',
      links: [
        { label: 'Carta y productos', route: '/admin/menu', symbol: '≡' },
        { label: 'Datos del restaurante', route: '/admin/settings', symbol: '⚙' },
      ],
    },
    {
      label: 'CANALES',
      links: [
        { label: 'Conexión WhatsApp', route: '/admin/whatsapp/connection', symbol: 'W' },
        { label: 'Mensajes automáticos', route: '/admin/whatsapp/messages', symbol: '✉' },
      ],
    },
    {
      label: 'ANÁLISIS',
      links: [{ label: 'Reportes', route: '/admin/reports', symbol: '▤' }],
    },
  ];

  constructor() {
    effect((onCleanup) => {
      if (!this.isMobile()) {
        this.mobileNavigationOpen.set(false);
        return;
      }
      if (!this.mobileNavigationOpen()) return;
      const overflow = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
      onCleanup(() => {
        this.document.body.style.overflow = overflow;
      });
    });
  }

  protected closeMobileNavigation(): void {
    this.mobileNavigationOpen.set(false);
  }

  protected toggleMobileNavigation(): void {
    this.mobileNavigationOpen.update((isOpen) => !isOpen);
  }

  protected async signOut(): Promise<void> {
    this.session.signOut();
    this.closeMobileNavigation();
    await this.router.navigateByUrl('/admin/login');
  }
}
