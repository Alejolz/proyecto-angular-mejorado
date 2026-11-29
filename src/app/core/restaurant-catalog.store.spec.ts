import { RestaurantCatalogStore, NewMenuItem } from './restaurant-catalog.store';

describe('RestaurantCatalogStore', () => {
  const valid: NewMenuItem = {
    categoryId: 'entradas',
    name: 'Arepa',
    description: '',
    price: 16000,
    image: 'https://example.test/image.jpg',
    imageAlt: 'Arepa',
  };

  it('keeps invalid products out of the catalog even when the form is bypassed', () => {
    const store = new RestaurantCatalogStore();
    const initial = store.products().length;
    for (const product of [
      { ...valid, name: '  ' },
      { ...valid, price: NaN },
      { ...valid, categoryId: 'missing' },
      { ...valid, image: 'https://' },
    ]) {
      expect(store.addProduct(product)).toBe(false);
    }
    expect(store.products()).toHaveLength(initial);
    expect(store.addCategory('   ')).toBe(false);
  });

  it('normalizes a valid product and keeps IDs unique after removals', () => {
    const store = new RestaurantCatalogStore();
    expect(store.addProduct({ ...valid, name: ' Arepa ' })).toBe(true);
    const id = store.products().at(-1)!.id;
    expect(store.products().at(-1)!.name).toBe('Arepa');
    store.removeProduct(id);
    store.addProduct(valid);
    expect(store.products().at(-1)!.id).not.toBe(id);
    store.toggleProductAvailability(store.products().at(-1)!.id);
    expect(store.products().at(-1)!.available).toBe(false);
  });
});
