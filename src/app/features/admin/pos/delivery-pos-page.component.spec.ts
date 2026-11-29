import { TestBed } from '@angular/core/testing';
import { DeliveryPosPageComponent } from './delivery-pos-page.component';
import { CourierDirectoryStore } from '../couriers/courier-directory.store';
import { provideRouter } from '@angular/router';

describe('DeliveryPosPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeliveryPosPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('shows three default statuses and keeps delivered orders hidden until filtered in', async () => {
    const fixture = TestBed.createComponent(DeliveryPosPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#pos-title')?.textContent).toContain('Pedidos en curso');
    expect(compiled.querySelectorAll('.order-lane')).toHaveLength(3);
    expect(compiled.querySelector('.sample-notice')?.textContent).toContain(
      'todavía no son pedidos reales',
    );
    expect(compiled.querySelector('#lane-received')?.textContent).toContain('Nuevos');
    expect(compiled.querySelector('#lane-delivered')).toBeNull();

    compiled.querySelector<HTMLButtonElement>('.delivered-filter')?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('#lane-delivered')?.textContent).toContain('Entregados');
  });

  it('requires courier assignment before accepting a new order', async () => {
    const fixture = TestBed.createComponent(DeliveryPosPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled
      .querySelector<HTMLButtonElement>('[aria-label="Aceptar y asignar, pedido 1042"]')
      ?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('#lane-received')?.closest('.order-lane')?.textContent).toContain(
      'Camila Rojas',
    );
    expect(
      compiled.querySelector<HTMLDialogElement>('.assignment-dialog')?.hasAttribute('open'),
    ).toBe(true);

    const courierSelect = compiled.querySelector<HTMLSelectElement>('#assignment-courier');
    if (!courierSelect) throw new Error('Courier assignment selector not found');
    courierSelect.value = 'courier-1';
    courierSelect.dispatchEvent(new Event('change', { bubbles: true }));
    compiled.querySelector<HTMLButtonElement>('.dialog-actions .confirm-button')?.click();
    fixture.detectChanges();

    const preparingLane = compiled.querySelector('#lane-preparing')?.closest('.order-lane');
    expect(preparingLane?.textContent).toContain('Camila Rojas');
    expect(preparingLane?.textContent).toContain('Daniel Pérez');
    expect(compiled.querySelector('#lane-received')?.closest('.order-lane')?.textContent).toContain(
      'Sin pedidos',
    );
  });

  it('adds a custom status column', async () => {
    const fixture = TestBed.createComponent(DeliveryPosPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const statusInput = compiled.querySelector<HTMLInputElement>('#new-status-title');
    const statusForm = compiled.querySelector<HTMLFormElement>('.add-status-form');

    if (!statusInput || !statusForm) throw new Error('Add-status form not found');
    statusInput.value = 'Revisión';
    statusInput.dispatchEvent(new Event('input', { bubbles: true }));
    statusForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(compiled.querySelectorAll('.order-lane')).toHaveLength(4);
    expect(compiled.querySelectorAll('.order-lane h2')[3]?.textContent).toContain('Revisión');
  });

  it('moves a card with the keyboard-accessible select and retains changes after leaving the page', async () => {
    const fixture = TestBed.createComponent(DeliveryPosPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const select = page.querySelector<HTMLSelectElement>('#status-1041')!;
    select.value = 'on-route';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('#lane-on-route')?.closest('.order-lane')?.textContent).toContain(
      'Mateo Torres',
    );
    fixture.destroy();
    const reopened = TestBed.createComponent(DeliveryPosPageComponent);
    await reopened.whenStable();
    const restored = reopened.nativeElement as HTMLElement;
    expect(restored.querySelector('#lane-on-route')?.closest('.order-lane')?.textContent).toContain(
      'Mateo Torres',
    );
    expect(
      restored.querySelector('#lane-preparing')?.closest('.order-lane')?.textContent,
    ).not.toContain('Mateo Torres');
  });

  it('keeps new orders pending when there are no active couriers', async () => {
    const couriers = TestBed.inject(CourierDirectoryStore);
    for (const courier of couriers.couriers()) couriers.removeCourier(courier.id);
    const fixture = TestBed.createComponent(DeliveryPosPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLButtonElement>('[aria-label="Aceptar y asignar, pedido 1042"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.no-couriers')?.textContent).toContain(
      'No hay domiciliarios activos',
    );
    expect(
      page.querySelector<HTMLButtonElement>('.assignment-dialog .confirm-button')?.disabled,
    ).toBe(true);
    expect(page.querySelector('#lane-received')?.closest('.order-lane')?.textContent).toContain(
      'Camila Rojas',
    );
  });
});
