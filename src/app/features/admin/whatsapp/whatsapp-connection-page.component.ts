import { Component, ElementRef, signal, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';

type WhatsAppConnectionMode = 'cloud-api' | 'coexistence';

@Component({
  imports: [RouterLink],
  selector: 'app-whatsapp-connection-page',
  styleUrl: './whatsapp-connection-page.component.css',
  templateUrl: './whatsapp-connection-page.component.html',
})
export class WhatsAppConnectionPageComponent {
  @ViewChild('metaSetupDialog')
  private readonly metaSetupDialog!: ElementRef<HTMLDialogElement>;

  protected readonly selectedMode = signal<WhatsAppConnectionMode>('cloud-api');
  protected readonly isConnected = signal(false);

  protected selectMode(mode: WhatsAppConnectionMode): void {
    this.selectedMode.set(mode);
  }

  protected startMetaSignup(): void {
    const dialog = this.metaSetupDialog.nativeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  protected closeMetaSetup(): void {
    const dialog = this.metaSetupDialog.nativeElement;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
}
