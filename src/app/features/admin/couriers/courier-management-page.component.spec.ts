import { TestBed } from '@angular/core/testing';
import { CourierManagementPageComponent } from './courier-management-page.component';

describe('CourierManagementPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourierManagementPageComponent],
    }).compileComponents();
  });

  it('renders courier configuration and demo profiles', async () => {
    const fixture = TestBed.createComponent(CourierManagementPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#couriers-title')?.textContent).toContain('Domiciliarios');
    expect(compiled.querySelectorAll('.courier-row')).toHaveLength(3);
    expect(compiled.querySelector('.demo-notice')?.textContent).toContain('solo en memoria');
  });

  it('pauses and resumes a courier', async () => {
    const fixture = TestBed.createComponent(CourierManagementPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    compiled.querySelector<HTMLButtonElement>('.courier-row .text-button')?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('.courier-row .status-label')?.textContent).toContain('Pausado');
  });

  it('rejects a phone made only of separators and exposes its error to assistive technology', async () => {
    const fixture = TestBed.createComponent(CourierManagementPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    for (const [id, value] of [
      ['courier-name', 'Prueba'],
      ['courier-phone', '-------'],
      ['courier-zone', 'Norte'],
    ]) {
      const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    page
      .querySelector<HTMLFormElement>('form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(page.querySelectorAll('.courier-row')).toHaveLength(3);
    expect(page.querySelector('#courier-phone-errors')?.textContent).toContain('7 a 15 dígitos');
    expect(page.querySelector('#courier-phone')?.getAttribute('aria-describedby')).toBe(
      'courier-phone-errors',
    );
  });
});
