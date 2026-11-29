import { TestBed } from '@angular/core/testing';
import { BreakpointObserver } from '@angular/cdk/layout';
import { BehaviorSubject } from 'rxjs';
import { PublicOrderPageComponent } from './public-order-page.component';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { RestaurantCatalogStore } from '../../core/restaurant-catalog.store';

describe('PublicOrderPageComponent', () => {
  const viewport = new BehaviorSubject({ matches: false, breakpoints: {} });
  const parameters = new BehaviorSubject(convertToParamMap({ slug: 'sabor-verde' }));
  beforeEach(async () => {
    viewport.next({ matches: false, breakpoints: {} });
    parameters.next(convertToParamMap({ slug: 'sabor-verde' }));
    await TestBed.configureTestingModule({
      imports: [PublicOrderPageComponent],
      providers: [
        provideRouter([]),
        { provide: BreakpointObserver, useValue: { observe: () => viewport } },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: parameters, snapshot: { paramMap: parameters.value } },
        },
      ],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('shows an unavailable restaurant and reacts when its slug changes', async () => {
    parameters.next(convertToParamMap({ slug: 'missing' }));
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('#unavailable-title')?.textContent).toBe('Restaurante no disponible');
    expect(page.querySelector('.product-card')).toBeNull();
    parameters.next(convertToParamMap({ slug: 'sabor-verde' }));
    await fixture.whenStable();
    expect(page.querySelector('.product-card')).not.toBeNull();
  });

  it('does not open WhatsApp for an invalid configured phone', async () => {
    TestBed.inject(RestaurantCatalogStore).restaurant.whatsappNumber = 'invalid?redirect=elsewhere';
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page
      .querySelector<HTMLButtonElement>('[aria-label="Agregar Patacones con guacamole"]')!
      .click();
    await fixture.whenStable();
    page.querySelector<HTMLInputElement>('input[value="near"]')!.click();
    await fixture.whenStable();
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      page.querySelector<HTMLButtonElement>('.confirm-button')!.click();
      await fixture.whenStable();
      expect(open).not.toHaveBeenCalled();
      expect(page.querySelector('[role="alert"]')?.textContent).toContain('número de WhatsApp');
    } finally {
      open.mockRestore();
    }
  });

  it('should render the restaurant menu', async () => {
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand-copy strong')?.textContent).toContain('Sabor Verde');
    expect(compiled.querySelector('#menu-title')?.textContent).toContain('Nuestra carta');
  });

  it('should add a menu item to the order', async () => {
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    compiled
      .querySelector<HTMLButtonElement>('[aria-label="Agregar Patacones con guacamole"]')
      ?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('.cart-badge')?.textContent?.trim()).toBe('1');
    expect(compiled.querySelector('.cart-line-name')?.textContent).toContain(
      'Patacones con guacamole',
    );
  });

  it('keeps a product usable when its image fails to load', async () => {
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page.querySelector<HTMLImageElement>('.product-image')!.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(page.querySelector('.image-fallback')?.getAttribute('aria-label')).toContain('Imagen no disponible');
    page.querySelector<HTMLButtonElement>('[aria-label="Agregar Patacones con guacamole"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.cart-badge')?.textContent?.trim()).toBe('1');
  });

  it('filters categories and removes the final unit without a negative total', async () => {
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const tabs = page.querySelectorAll<HTMLButtonElement>('.category-tab');
    tabs[3].click();
    await fixture.whenStable();
    expect(page.querySelectorAll('.product-card')).toHaveLength(3);
    expect(page.querySelector('.menu-grid')?.textContent).toContain('Limonada de coco');
    expect(page.querySelector('.menu-grid')?.textContent).not.toContain('Bandeja paisa');
    page.querySelector<HTMLButtonElement>('[aria-label="Agregar Limonada de coco"]')!.click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('[aria-label="Restar uno de Limonada de coco"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.cart-badge')?.textContent?.trim()).toBe('0');
    expect(page.querySelector('.cart-empty')?.textContent).toContain('Tu pedido está vacío');
  });

  it('lets a mobile customer review the order, select delivery and continue on WhatsApp', async () => {
    viewport.next({ matches: true, breakpoints: {} });
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('#pedido')).toBeNull();
    page
      .querySelector<HTMLButtonElement>('[aria-label="Agregar Patacones con guacamole"]')!
      .click();
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('.mobile-order-bar button')!.click();
    await fixture.whenStable();

    const dialog = page.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(dialog.querySelector<HTMLButtonElement>('.confirm-button')!.disabled).toBe(true);
    dialog.querySelector<HTMLInputElement>('input[value="near"]')!.click();
    await fixture.whenStable();
    expect(dialog.querySelector('.grand-total strong')!.textContent).toContain('$17.000');

    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    try {
      dialog.querySelector<HTMLButtonElement>('.confirm-button')!.click();
      expect(open).toHaveBeenCalledOnce();
      const url = new URL(String(open.mock.calls[0][0]));
      expect(url.origin).toBe('https://wa.me');
      expect(url.searchParams.get('text')).toContain('1 x Patacones con guacamole: $14.000');
      expect(url.searchParams.get('text')).toContain('Total: $17.000');
    } finally {
      open.mockRestore();
    }

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await fixture.whenStable();
    expect(page.querySelector('[role="dialog"]')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(page.querySelector('.cart-badge')!.textContent!.trim()).toBe('1');
  });

  it('keeps the order and unlocks the page when switching from mobile to desktop', async () => {
    viewport.next({ matches: true, breakpoints: {} });
    const fixture = TestBed.createComponent(PublicOrderPageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    page
      .querySelector<HTMLButtonElement>('[aria-label="Agregar Patacones con guacamole"]')!
      .click();
    page.querySelector<HTMLButtonElement>('.header-order')!.click();
    await fixture.whenStable();
    expect(document.body.style.overflow).toBe('hidden');

    viewport.next({ matches: false, breakpoints: {} });
    await fixture.whenStable();
    expect(page.querySelector('[role="dialog"]')).toBeNull();
    expect(page.querySelector('.cart-line-name')!.textContent).toContain('Patacones');
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(page.querySelector('.cart-panel-open')).toBeNull();
  });
});
