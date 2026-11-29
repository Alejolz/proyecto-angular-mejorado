import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { WhatsAppConnectionPageComponent } from './whatsapp-connection-page.component';

describe('WhatsAppConnectionPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WhatsAppConnectionPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('offers separate Cloud API and coexistence choices while disconnected', async () => {
    const fixture = TestBed.createComponent(WhatsAppConnectionPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.connection-status')?.textContent).toContain('Sin conectar');
    expect(compiled.querySelectorAll('input[name="connection-mode"]')).toHaveLength(2);
    expect(compiled.textContent).toContain('Conservar WhatsApp Business App (coexistencia)');
  });

  it('shows coexistence requirements when that option is selected', async () => {
    const fixture = TestBed.createComponent(WhatsAppConnectionPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const coexistence = compiled.querySelector<HTMLInputElement>('input[value="coexistence"]');
    if (!coexistence) throw new Error('Coexistence mode not found');
    coexistence.click();
    fixture.detectChanges();

    expect(compiled.querySelector('.coexistence-notice')?.textContent).toContain('historial');
    expect(compiled.querySelector('.connection-status')?.textContent).toContain('Sin conectar');
  });
});
