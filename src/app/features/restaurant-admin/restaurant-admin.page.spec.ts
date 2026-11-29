import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MenuManagementPage } from './restaurant-admin.page';

describe('MenuManagementPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuManagementPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should render the menu editor', async () => {
    const fixture = TestBed.createComponent(MenuManagementPage);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('#admin-title')?.textContent).toContain('Carta y productos');
    expect(compiled.querySelector('.prototype-notice')?.textContent).toContain(
      'no hay autenticación real',
    );
  });

  it('should add a product to the shared catalog', async () => {
    const fixture = TestBed.createComponent(MenuManagementPage);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const form = compiled.querySelector<HTMLFormElement>('.product-form');
    const name = form?.querySelector<HTMLInputElement>('#product-name');
    const price = form?.querySelector<HTMLInputElement>('#product-price');
    const image = form?.querySelector<HTMLInputElement>('#product-image');

    if (!form || !name || !price || !image) throw new Error('Product form not found');
    name.value = 'Arepa de choclo';
    name.dispatchEvent(new Event('input', { bubbles: true }));
    price.value = '16000';
    price.dispatchEvent(new Event('input', { bubbles: true }));
    image.value = 'https://example.com/arepa.jpg';
    image.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    form.querySelector<HTMLButtonElement>('button[type="submit"]')?.click();
    fixture.detectChanges();

    expect(compiled.querySelector('.inventory-list')?.textContent).toContain('Arepa de choclo');
  });

  it('associates a whitespace-only category error with the input instead of silently ignoring it', async () => {
    const fixture = TestBed.createComponent(MenuManagementPage);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const input = page.querySelector<HTMLInputElement>('#category-name')!;
    input.value = '   ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    page
      .querySelector<HTMLFormElement>('.category-form')!
      .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();
    expect(page.querySelectorAll('.category-list li')).toHaveLength(4);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe('category-name-errors');
    expect(page.querySelector('#category-name-errors')).not.toBeNull();
    expect(page.querySelector('main')).toBeNull();
  });
});
