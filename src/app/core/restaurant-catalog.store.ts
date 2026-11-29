import { Injectable, signal } from '@angular/core';
import { isValidHttpUrl, isValidPrice, isValidText } from './input-validation';

export interface RestaurantProfile {
  slug: string;
  name: string;
  logoUrl: string | null;
  tagline: string;
  whatsappNumber: string;
}

export interface MenuCategory {
  id: string;
  name: string;
  icon: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  imageAlt: string;
  available: boolean;
  badge?: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  detail: string;
  price: number;
}

export type NewMenuItem = Omit<MenuItem, 'id' | 'available'>;

const SAMPLE_CATEGORIES: MenuCategory[] = [
  { id: 'entradas', name: 'Entradas', icon: '🥑' },
  { id: 'fuertes', name: 'Platos fuertes', icon: '🍽' },
  { id: 'bebidas', name: 'Bebidas', icon: '🥤' },
  { id: 'postres', name: 'Postres', icon: '🍰' },
];

const SAMPLE_PRODUCTS: MenuItem[] = [
  {
    id: 'e1', categoryId: 'entradas', name: 'Patacones con guacamole',
    description: 'Crujientes, con guacamole fresco y suero costeño.', price: 14000,
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Entrada fresca con vegetales y aguacate', available: true, badge: 'Favorito de la casa',
  },
  {
    id: 'e2', categoryId: 'entradas', name: 'Empanadas de pollo',
    description: 'Tres empanadas doradas con ají casero.', price: 12000,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Empanadas doradas recién preparadas', available: true,
  },
  {
    id: 'e3', categoryId: 'entradas', name: 'Tabla de quesos',
    description: 'Quesos seleccionados, miel y nueces.', price: 18000,
    image: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Tabla para compartir con quesos y acompañamientos', available: true,
  },
  {
    id: 'f1', categoryId: 'fuertes', name: 'Bandeja paisa',
    description: 'Fríjoles, chicharrón, arroz, huevo y aguacate.', price: 32000,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Plato abundante con ingredientes frescos', available: true, badge: 'El más pedido',
  },
  {
    id: 'f2', categoryId: 'fuertes', name: 'Pechuga a la plancha',
    description: 'Con papa criolla y ensalada de la huerta.', price: 28000,
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Pechuga a la plancha servida con guarnición', available: true,
  },
  {
    id: 'f3', categoryId: 'fuertes', name: 'Costillas BBQ',
    description: 'Media libra glaseada, con puré de papa.', price: 34000,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Costillas a la parrilla con salsa BBQ', available: true,
  },
  {
    id: 'f4', categoryId: 'fuertes', name: 'Trucha a la plancha',
    description: 'Con arroz de coco y patacón recién hecho.', price: 30000,
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Pescado a la plancha acompañado de vegetales', available: true,
  },
  {
    id: 'b1', categoryId: 'bebidas', name: 'Limonada de coco',
    description: 'Cremosa y refrescante, preparada al momento.', price: 8000,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Bebida fría con frutas frescas', available: true, badge: 'Muy refrescante',
  },
  {
    id: 'b2', categoryId: 'bebidas', name: 'Jugo natural',
    description: 'Elige el sabor del día, en agua o leche.', price: 7000,
    image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Jugo natural de frutas servido frío', available: true,
  },
  {
    id: 'b3', categoryId: 'bebidas', name: 'Gaseosa',
    description: 'Botella personal de 350 ml.', price: 5000,
    image: 'https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Bebida fría con hielo', available: true,
  },
  {
    id: 'p1', categoryId: 'postres', name: 'Torta de tres leches',
    description: 'Porción suave, cremosa y hecha en casa.', price: 9000,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Porción de torta decorada para postre', available: true, badge: 'Hecho en casa',
  },
  {
    id: 'p2', categoryId: 'postres', name: 'Flan de coco',
    description: 'Receta de la casa con caramelo suave.', price: 8000,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85',
    imageAlt: 'Postre cremoso servido frío', available: true,
  },
];

const SAMPLE_DELIVERY_ZONES: DeliveryZone[] = [
  { id: 'near', name: 'Zona cercana', detail: 'Menos de 2 km', price: 3000 },
  { id: 'mid', name: 'Zona media', detail: 'De 2 a 5 km', price: 5500 },
  { id: 'far', name: 'Zona lejana', detail: 'Más de 5 km', price: 8000 },
];

@Injectable({ providedIn: 'root' })
export class RestaurantCatalogStore {
  readonly restaurant: RestaurantProfile = {
    slug: 'sabor-verde',
    name: 'Sabor Verde',
    logoUrl: null,
    tagline: 'Cocina fresca, hecha con cariño',
    whatsappNumber: '573000000000',
  };

  readonly deliveryZones = SAMPLE_DELIVERY_ZONES;

  private readonly categoryState = signal(SAMPLE_CATEGORIES);
  private readonly productState = signal(SAMPLE_PRODUCTS);
  private categorySequence = 0;
  private productSequence = 0;

  readonly categories = this.categoryState.asReadonly();
  readonly products = this.productState.asReadonly();

  addCategory(name: string): boolean {
    if (!isValidText(name, 1, 40)) return false;
    const id = `custom-category-${++this.categorySequence}`;
    this.categoryState.update((categories) => [
      ...categories,
      { id, name: name.trim(), icon: '✳' },
    ]);
    return true;
  }

  addProduct(product: NewMenuItem): boolean {
    if (
      !isValidText(product.name, 1, 80) ||
      product.description.length > 160 ||
      !isValidPrice(product.price) ||
      !isValidHttpUrl(product.image) ||
      !this.categories().some((category) => category.id === product.categoryId)
    )
      return false;
    const id = `custom-product-${++this.productSequence}`;
    this.productState.update((products) => [
      ...products,
      {
        ...product,
        name: product.name.trim(),
        description: product.description.trim(),
        image: product.image.trim(),
        imageAlt: product.name.trim(),
        id,
        available: true,
      },
    ]);
    return true;
  }

  toggleProductAvailability(productId: string): void {
    this.productState.update((products) =>
      products.map((product) =>
        product.id === productId ? { ...product, available: !product.available } : product,
      ),
    );
  }

  removeProduct(productId: string): void {
    this.productState.update((products) => products.filter((product) => product.id !== productId));
  }
}

