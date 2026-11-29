import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MenuCategory, RestaurantCatalogStore } from '../../core/restaurant-catalog.store';

const FREE_DESSERT_THRESHOLD = 50000;
const CURRENCY_FORMATTER = new Intl.NumberFormat('es-CO');

@Component({
  imports: [NgOptimizedImage, CdkTrapFocus, RouterLink],
  selector: 'app-public-order-page',
  styleUrl: './public-order-page.component.css',
  templateUrl: './public-order-page.component.html',
})
export class PublicOrderPageComponent {
  private readonly catalog = inject(RestaurantCatalogStore);
  private readonly document = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly routeParameters = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  protected readonly restaurantExists = computed(
    () => this.routeParameters().get('slug') === this.catalog.restaurant.slug,
  );
  protected readonly isMobile = toSignal(
    inject(BreakpointObserver)
      .observe('(max-width: 959px)')
      .pipe(map((state) => state.matches)),
    { initialValue: false },
  );

  protected readonly restaurant = this.catalog.restaurant;
  protected readonly restaurantInitials = this.restaurant.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  protected readonly deliveryZones = this.catalog.deliveryZones;
  protected readonly selectedCategory = signal('all');
  protected readonly quantities = signal<Record<string, number>>({});
  protected readonly selectedZoneId = signal<string | null>(null);
  protected readonly mobileCartOpen = signal(false);
  protected readonly dessertGiftAdded = signal(false);
  protected readonly orderError = signal('');
  protected readonly unavailableImages = signal<ReadonlySet<string>>(new Set());

  protected readonly categories = computed<MenuCategory[]>(() => [
    { id: 'all', name: 'Todo el menú', icon: '✳' },
    ...this.catalog.categories(),
  ]);

  protected readonly visibleItems = computed(() => {
    const categoryId = this.selectedCategory();
    return this.catalog
      .products()
      .filter((item) => item.available && (categoryId === 'all' || item.categoryId === categoryId));
  });

  protected readonly cartItems = computed(() => {
    const products = new Map(this.catalog.products().map((item) => [item.id, item]));
    return Object.entries(this.quantities()).flatMap(([id, quantity]) => {
      const item = products.get(id);
      return item?.available && quantity > 0 ? [{ ...item, quantity }] : [];
    });
  });

  protected readonly itemCount = computed(() =>
    this.cartItems().reduce((count, item) => count + item.quantity, 0),
  );

  protected readonly subtotal = computed(() =>
    this.cartItems().reduce((total, item) => total + item.price * item.quantity, 0),
  );

  protected readonly selectedZone = computed(
    () => this.deliveryZones.find((zone) => zone.id === this.selectedZoneId()) ?? null,
  );

  protected readonly total = computed(() => this.subtotal() + (this.selectedZone()?.price ?? 0));
  protected readonly dessertGiftAvailable = computed(
    () => this.subtotal() >= FREE_DESSERT_THRESHOLD,
  );
  protected readonly amountToDessert = computed(() =>
    Math.max(0, FREE_DESSERT_THRESHOLD - this.subtotal()),
  );
  protected readonly dessertProgress = computed(() =>
    Math.min(100, (this.subtotal() / FREE_DESSERT_THRESHOLD) * 100),
  );
  protected readonly canConfirmOrder = computed(
    () => this.itemCount() > 0 && this.selectedZone() !== null,
  );

  constructor() {
    effect(() => {
      if (!this.restaurantExists()) {
        this.quantities.set({});
        this.mobileCartOpen.set(false);
        this.selectedZoneId.set(null);
        this.dessertGiftAdded.set(false);
      }
    });
    effect((onCleanup) => {
      if (!this.isMobile()) {
        this.mobileCartOpen.set(false);
        return;
      }
      if (!this.mobileCartOpen()) return;
      const previousOverflow = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
      onCleanup(() => {
        this.document.body.style.overflow = previousOverflow;
      });
    });
  }

  protected selectCategory(categoryId: string): void {
    this.selectedCategory.set(categoryId);
  }

  protected markImageUnavailable(itemId: string): void {
    this.unavailableImages.update((images) => new Set([...images, itemId]));
  }

  protected changeQuantity(itemId: string, change: number): void {
    if (
      !this.restaurantExists() ||
      !Number.isSafeInteger(change) ||
      !this.catalog.products().some((item) => item.id === itemId && item.available)
    )
      return;
    this.orderError.set('');
    this.quantities.update((current) => {
      const next = { ...current };
      const quantity = (next[itemId] ?? 0) + change;
      if (!Number.isSafeInteger(quantity)) return current;
      if (quantity <= 0) {
        delete next[itemId];
      } else {
        next[itemId] = quantity;
      }
      return next;
    });
  }

  protected selectZone(zoneId: string): void {
    this.selectedZoneId.set(zoneId);
  }

  protected toggleDessertGift(): void {
    this.dessertGiftAdded.update((added) => !added);
  }

  protected formatPrice(value: number): string {
    return `$${CURRENCY_FORMATTER.format(value)}`;
  }

  protected openMobileCart(): void {
    if (this.isMobile()) {
      this.mobileCartOpen.set(true);
    } else {
      this.document.getElementById('pedido')?.scrollIntoView({ block: 'start' });
    }
  }

  protected closeMobileCart(): void {
    this.mobileCartOpen.set(false);
  }

  protected confirmOrder(): void {
    const zone = this.selectedZone();
    if (!zone || !this.canConfirmOrder() || !this.restaurantExists()) return;
    if (!/^[1-9]\d{6,14}$/.test(this.restaurant.whatsappNumber)) {
      this.orderError.set(
        'El número de WhatsApp del restaurante no está disponible. Intenta más tarde.',
      );
      return;
    }

    const itemLines = this.cartItems().map(
      (item) => `${item.quantity} x ${item.name}: ${this.formatPrice(item.price * item.quantity)}`,
    );
    if (this.dessertGiftAvailable() && this.dessertGiftAdded()) {
      itemLines.push('1 x Torta de tres leches: CORTESÍA');
    }

    const message = [
      `Hola, quiero hacer un pedido en ${this.restaurant.name}:`,
      '',
      ...itemLines,
      '',
      `Subtotal: ${this.formatPrice(this.subtotal())}`,
      `Domicilio (${zone.name}): ${this.formatPrice(zone.price)}`,
      `Total: ${this.formatPrice(this.total())}`,
    ].join('\n');

    const url = new URL(`https://wa.me/${this.restaurant.whatsappNumber}`);
    url.searchParams.set('text', message);
    try {
      window.open(url.toString(), '_blank', 'noopener,noreferrer');
    } catch {
      this.orderError.set(
        'No se pudo abrir WhatsApp. Revisa los permisos del navegador e intenta de nuevo.',
      );
    }
  }
}
