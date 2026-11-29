import { Injectable, signal } from '@angular/core';
import { isValidText } from '../../../core/input-validation';

export interface DeliveryOrder {
  id: string;
  customer: string;
  receivedAt: string;
  address: string;
  items: string[];
  total: number;
  status: string;
  courierId?: string;
}

export interface OrderColumn {
  id: string;
  title: string;
  actionLabel: string | null;
  isDelivered?: boolean;
}

const DEFAULT_STATUSES: OrderColumn[] = [
  { id: 'received', title: 'Nuevos', actionLabel: 'Aceptar y asignar' },
  { id: 'preparing', title: 'En preparación', actionLabel: 'Marcar en camino' },
  { id: 'on-route', title: 'En camino', actionLabel: 'Marcar entregado' },
  { id: 'delivered', title: 'Entregados', actionLabel: null, isDelivered: true },
];

const SAMPLE_ORDERS: DeliveryOrder[] = [
  {
    id: '1042',
    customer: 'Camila Rojas',
    receivedAt: '12:24 p. m.',
    address: 'Cra. 12 # 84-21',
    items: ['2 × Bandeja paisa', '1 × Limonada de coco'],
    total: 72000,
    status: 'received',
  },
  {
    id: '1041',
    customer: 'Mateo Torres',
    receivedAt: '12:18 p. m.',
    address: 'Calle 76 # 10-35',
    items: ['1 × Costillas BBQ', '2 × Gaseosa'],
    total: 47000,
    status: 'preparing',
  },
  {
    id: '1040',
    customer: 'Laura Gómez',
    receivedAt: '12:10 p. m.',
    address: 'Cra. 7 # 68-14',
    items: ['1 × Trucha a la plancha', '1 × Jugo natural'],
    total: 40000,
    status: 'on-route',
    courierId: 'courier-2',
  },
  {
    id: '1039',
    customer: 'Andrés Ruiz',
    receivedAt: '12:02 p. m.',
    address: 'Calle 85 # 15-08',
    items: ['2 × Pechuga a la plancha'],
    total: 59000,
    status: 'on-route',
  },
  {
    id: '1038',
    customer: 'Sara Méndez',
    receivedAt: '11:42 a. m.',
    address: 'Cra. 11 # 93-42',
    items: ['1 × Tabla de quesos'],
    total: 21000,
    status: 'delivered',
  },
];

@Injectable({ providedIn: 'root' })
export class DeliveryBoardStore {
  private readonly orderState = signal(
    SAMPLE_ORDERS.map((order) => ({ ...order, items: [...order.items] })),
  );
  private readonly statusState = signal(DEFAULT_STATUSES.map((status) => ({ ...status })));
  private statusSequence = 0;
  readonly orders = this.orderState.asReadonly();
  readonly statuses = this.statusState.asReadonly();

  addStatus(title: string): boolean {
    const name = title.trim();
    if (
      !isValidText(title, 2, 32) ||
      this.statuses().some(
        (status) => status.title.toLocaleLowerCase('es') === name.toLocaleLowerCase('es'),
      )
    )
      return false;
    const customStatus: OrderColumn = {
      id: 'custom-' + ++this.statusSequence,
      title: name,
      actionLabel: null,
    };
    this.statusState.update((statuses) => {
      const next = [...statuses];
      const deliveredIndex = next.findIndex((status) => status.isDelivered);
      next.splice(deliveredIndex < 0 ? next.length : deliveredIndex, 0, customStatus);
      return next;
    });
    return true;
  }

  updateOrderStatus(orderId: string, targetStatus: string, courierId?: string): boolean {
    const order = this.orders().find((item) => item.id === orderId);
    if (
      !order ||
      order.status === 'delivered' ||
      targetStatus === 'received' ||
      !this.statuses().some((status) => status.id === targetStatus) ||
      (order.status === 'received' && !courierId)
    )
      return false;
    this.orderState.update((orders) =>
      orders.map((item) =>
        item.id === orderId
          ? { ...item, status: targetStatus, courierId: courierId ?? item.courierId }
          : item,
      ),
    );
    return true;
  }
}
