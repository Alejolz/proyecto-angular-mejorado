import { computed, Injectable, signal } from '@angular/core';
import { isValidPhone, isValidText } from '../../../core/input-validation';

export type CourierTransport = 'Moto' | 'Bicicleta' | 'Carro';

export interface Courier {
  id: string;
  name: string;
  phone: string;
  transport: CourierTransport;
  zone: string;
  active: boolean;
}

export type NewCourier = Omit<Courier, 'id' | 'active'>;

const SAMPLE_COURIERS: Courier[] = [
  {
    id: 'courier-1',
    name: 'Daniel Pérez',
    phone: '300 555 0101',
    transport: 'Moto',
    zone: 'Zona cercana',
    active: true,
  },
  {
    id: 'courier-2',
    name: 'Mariana López',
    phone: '300 555 0102',
    transport: 'Bicicleta',
    zone: 'Zona media',
    active: true,
  },
  {
    id: 'courier-3',
    name: 'Andrés Castro',
    phone: '300 555 0103',
    transport: 'Moto',
    zone: 'Todas las zonas',
    active: false,
  },
];

@Injectable({ providedIn: 'root' })
export class CourierDirectoryStore {
  private readonly courierState = signal(SAMPLE_COURIERS);
  private sequence = SAMPLE_COURIERS.length;

  readonly couriers = this.courierState.asReadonly();
  readonly activeCount = computed(
    () => this.courierState().filter((courier) => courier.active).length,
  );

  addCourier(courier: NewCourier): boolean {
    if (
      !isValidText(courier.name, 2, 80) ||
      !isValidText(courier.zone, 1, 80) ||
      !isValidPhone(courier.phone) ||
      !['Moto', 'Bicicleta', 'Carro'].includes(courier.transport)
    )
      return false;
    const id = `courier-${++this.sequence}`;
    this.courierState.update((current) => [
      ...current,
      {
        ...courier,
        name: courier.name.trim(),
        phone: courier.phone.trim(),
        zone: courier.zone.trim(),
        id,
        active: true,
      },
    ]);
    return true;
  }

  toggleActive(courierId: string): void {
    this.courierState.update((current) =>
      current.map((courier) =>
        courier.id === courierId ? { ...courier, active: !courier.active } : courier,
      ),
    );
  }

  removeCourier(courierId: string): void {
    this.courierState.update((current) => current.filter((courier) => courier.id !== courierId));
  }
}
