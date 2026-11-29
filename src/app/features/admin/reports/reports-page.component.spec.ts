import { TestBed } from '@angular/core/testing';
import { ReportsPageComponent } from './reports-page.component';

describe('ReportsPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ReportsPageComponent] }).compileComponents();
  });

  it('renders the date calendar filters and sales report', async () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#reports-title')?.textContent).toContain('Reportes');
    expect(compiled.querySelector('#report-start-date')).not.toBeNull();
    expect(compiled.querySelector('#report-end-date')).not.toBeNull();
    expect(compiled.querySelector('#sales-title')?.textContent).toContain('Ventas por día');
    expect(compiled.querySelector('.demo-notice')?.textContent).toContain('Reporte de muestra');
  });

  it('filters the report when a quick date range is selected', async () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled.querySelector<HTMLButtonElement>('.range-presets button:nth-child(2)')?.click();
    fixture.detectChanges();

    expect(
      (compiled.querySelector('#report-start-date') as HTMLInputElement | null)?.value,
    ).not.toBe('');
    expect(compiled.querySelector('#orders-title')?.textContent).toContain('Pedidos del periodo');
    expect(compiled.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
    expect(
      compiled
        .querySelector('.range-presets button:nth-child(2)')
        ?.classList.contains('preset-active'),
    ).toBe(true);
  });

  it('handles an empty date without throwing or building an invalid chart', async () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const start = page.querySelector<HTMLInputElement>('#report-start-date')!;
    start.value = '';
    start.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Selecciona ambas fechas');
    expect(page.querySelectorAll('tbody tr')).toHaveLength(0);
    expect(page.querySelector('.sales-chart')).toBeNull();
  });

  it('includes both ends of a 90-day period and rejects a 91-day period', async () => {
    const fixture = TestBed.createComponent(ReportsPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const start = page.querySelector<HTMLInputElement>('#report-start-date')!;
    const end = page.querySelector<HTMLInputElement>('#report-end-date')!;
    const today = new Date(`${end.value}T00:00:00Z`);
    const shift = (offset: number) =>
      new Date(today.getTime() + offset * 86400000).toISOString().slice(0, 10);
    start.value = shift(-89);
    start.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelectorAll('.chart-day')).toHaveLength(90);
    expect(page.querySelectorAll('.sales-data li')).toHaveLength(90);
    expect(page.querySelector('[role="alert"]')).toBeNull();
    start.value = shift(-90);
    start.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('90 días');
    expect(page.querySelectorAll('.chart-day')).toHaveLength(0);
    end.value = shift(1);
    end.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('[role="alert"]')?.textContent).toContain('posterior a hoy');
  });
});
