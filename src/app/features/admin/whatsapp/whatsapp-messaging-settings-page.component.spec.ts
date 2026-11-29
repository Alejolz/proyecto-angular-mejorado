import { TestBed } from '@angular/core/testing';
import { WhatsAppMessagingSettingsPageComponent } from './whatsapp-messaging-settings-page.component';
import { WhatsAppSettingsStore } from './whatsapp-settings.store';

describe('WhatsAppMessagingSettingsPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsAppMessagingSettingsPageComponent],
    }).compileComponents();
  });

  it('renders message automation preferences separately from account connection', async () => {
    const fixture = TestBed.createComponent(WhatsAppMessagingSettingsPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#messaging-title')?.textContent).toContain(
      'Mensajes automáticos',
    );
    expect(compiled.querySelector('.connection-section')).toBeNull();
    expect(compiled.querySelector('#welcome-message')).not.toBeNull();
    expect(compiled.querySelector('#notifications-title')?.textContent).toContain(
      'Avisos al cliente',
    );
  });

  it('previews the welcome message with the restaurant name and menu link', async () => {
    const fixture = TestBed.createComponent(WhatsAppMessagingSettingsPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.message-bubble')?.textContent).toContain('Sabor Verde');
    expect(compiled.querySelector('.message-bubble a')?.getAttribute('href')).toContain(
      '/r/sabor-verde',
    );
  });

  it('saves when an invalid welcome message is disabled and clears success when edited', async () => {
    const fixture = TestBed.createComponent(WhatsAppMessagingSettingsPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const message = page.querySelector<HTMLTextAreaElement>('#welcome-message')!;
    message.value = '';
    message.dispatchEvent(new Event('input', { bubbles: true }));
    page.querySelector<HTMLInputElement>('[aria-label="Activar mensaje de bienvenida"]')!.click();
    await fixture.whenStable();
    page
      .querySelector<HTMLFormElement>('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(TestBed.inject(WhatsAppSettingsStore).settings().welcomeEnabled).toBe(false);
    expect(page.querySelector('.saved-status')).not.toBeNull();
    page.querySelector<HTMLInputElement>('[aria-label="Activar mensaje de bienvenida"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.saved-status')).toBeNull();
  });

  it('renders dynamic welcome text as text and rejects an incomplete active schedule', async () => {
    const fixture = TestBed.createComponent(WhatsAppMessagingSettingsPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const message = page.querySelector<HTMLTextAreaElement>('#welcome-message')!;
    message.value = '<img src=x onerror=alert(1)> mensaje';
    message.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('.message-bubble img')).toBeNull();
    expect(page.querySelector('.message-bubble p')?.textContent).toContain('<img');
    page
      .querySelector<HTMLInputElement>('[aria-label="Activar respuesta fuera de horario"]')!
      .click();
    await fixture.whenStable();
    const opening = page.querySelector<HTMLInputElement>('#opening-time')!;
    opening.value = '';
    opening.dispatchEvent(new Event('input', { bubbles: true }));
    page
      .querySelector<HTMLFormElement>('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(page.querySelector('#opening-time-errors')?.textContent).toContain(
      'Selecciona una hora',
    );
    expect(TestBed.inject(WhatsAppSettingsStore).settings().afterHoursEnabled).toBe(false);
  });
});
