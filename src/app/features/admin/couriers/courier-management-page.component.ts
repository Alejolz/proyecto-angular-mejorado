import { Component, computed, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, validate } from '@angular/forms/signals';
import { isValidPhone, isValidText } from '../../../core/input-validation';
import { CourierDirectoryStore, CourierTransport } from './courier-directory.store';

interface CourierFormModel {
  name: string;
  phone: string;
  transport: CourierTransport;
  zone: string;
}

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-courier-management-page',
  styleUrl: './courier-management-page.component.css',
  templateUrl: './courier-management-page.component.html',
})
export class CourierManagementPageComponent {
  private readonly courierDirectory = inject(CourierDirectoryStore);

  protected readonly couriers = this.courierDirectory.couriers;
  protected readonly activeCount = this.courierDirectory.activeCount;
  protected readonly inactiveCount = computed(() => this.couriers().length - this.activeCount());
  protected readonly courierModel = signal<CourierFormModel>({
    name: '',
    phone: '',
    transport: 'Moto',
    zone: '',
  });
  protected readonly courierForm = form(
    this.courierModel,
    (path) => {
      validate(path.name, ({ value }) =>
        isValidText(value(), 2, 80)
          ? null
          : {
              kind: 'name',
              message:
                'Escribe un nombre de 2 a 80 caracteres, sin contar espacios al inicio o final.',
            },
      );
      validate(path.phone, ({ value }) =>
        isValidPhone(value())
          ? null
          : {
              kind: 'phone',
              message:
                'Escribe un teléfono con 7 a 15 dígitos; puedes usar espacios, +, - y paréntesis.',
            },
      );
      validate(path.zone, ({ value }) =>
        isValidText(value(), 1, 80)
          ? null
          : { kind: 'zone', message: 'Escribe una zona de hasta 80 caracteres.' },
      );
    },
    {
      submission: {
        action: async (field) => {
          const value = field().value();
          this.courierDirectory.addCourier({
            name: value.name.trim(),
            phone: value.phone.trim(),
            transport: value.transport,
            zone: value.zone.trim(),
          });
          this.courierModel.set({ name: '', phone: '', transport: 'Moto', zone: '' });
        },
      },
    },
  );

  protected toggleActive(courierId: string): void {
    this.courierDirectory.toggleActive(courierId);
  }

  protected removeCourier(courierId: string): void {
    this.courierDirectory.removeCourier(courierId);
  }
}
