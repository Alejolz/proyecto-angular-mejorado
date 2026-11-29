import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MenuCategory, RestaurantCatalogStore } from '../../core/restaurant-catalog.store';
import {
  httpUrlValidator,
  priceValidator,
  trimmedTextValidator,
} from '../../core/input-validation';

const CURRENCY_FORMATTER = new Intl.NumberFormat('es-CO');

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-menu-management-page',
  styleUrl: './restaurant-admin.page.css',
  templateUrl: './restaurant-admin.page.html',
})
export class MenuManagementPage {
  private readonly catalog = inject(RestaurantCatalogStore);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  protected readonly restaurant = this.catalog.restaurant;
  protected readonly categories = this.catalog.categories;
  protected readonly products = this.catalog.products;
  protected readonly categoryForm = this.formBuilder.group({
    name: ['', [trimmedTextValidator(1, 40)]],
  });

  protected readonly productForm = this.formBuilder.group({
    name: ['', [trimmedTextValidator(1, 80)]],
    categoryId: [
      'entradas',
      [
        Validators.required,
        (control) =>
          this.categories().some((category) => category.id === control.value)
            ? null
            : { category: true },
      ],
    ],
    description: ['', [Validators.maxLength(160)]],
    price: [0, [priceValidator]],
    image: ['', [httpUrlValidator]],
  });

  protected addCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    const name = this.categoryForm.getRawValue().name.trim();
    if (!name) return;

    this.catalog.addCategory(name);
    this.categoryForm.reset({ name: '' });
  }

  protected addProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const product = this.productForm.getRawValue();
    const name = product.name.trim();
    const description = product.description.trim();
    if (!name) return;

    this.catalog.addProduct({
      categoryId: product.categoryId,
      name,
      description,
      price: product.price,
      image: product.image.trim(),
      imageAlt: name,
    });
    this.productForm.reset({
      name: '',
      categoryId: this.catalog.categories()[0]?.id ?? '',
      description: '',
      price: 0,
      image: '',
    });
  }

  protected categoryName(categoryId: string): string {
    return (
      this.categories().find((category: MenuCategory) => category.id === categoryId)?.name ??
      'Sin categoría'
    );
  }

  protected formatPrice(price: number): string {
    return `$${CURRENCY_FORMATTER.format(price)}`;
  }

  protected toggleAvailability(productId: string): void {
    this.catalog.toggleProductAvailability(productId);
  }

  protected removeProduct(productId: string): void {
    this.catalog.removeProduct(productId);
  }
}
