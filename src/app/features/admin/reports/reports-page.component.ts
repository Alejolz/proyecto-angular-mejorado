import { Component, computed, signal } from '@angular/core';

interface ReportOrderLine {
  name: string;
  quantity: number;
}

interface ReportOrder {
  id: string;
  date: string;
  customer: string;
  total: number;
  status: 'received' | 'preparing' | 'on-route' | 'delivered';
  items: ReportOrderLine[];
}

interface DailySalesPoint {
  date: string;
  label: string;
  sales: number;
  height: number;
}

interface ProductSalesRow {
  name: string;
  quantity: number;
  sales: number;
  share: number;
}

const TODAY = localDateKey(new Date());
const CURRENCY_FORMATTER = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const DAY_FORMATTER = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' });
const DEMO_ORDER_SEEDS = [
  {
    offset: 0,
    total: 54000,
    customer: 'Camila Rojas',
    status: 'preparing',
    items: [
      { name: 'Bandeja paisa', quantity: 1 },
      { name: 'Limonada de coco', quantity: 2 },
    ],
  },
  {
    offset: 0,
    total: 39000,
    customer: 'Mateo Torres',
    status: 'received',
    items: [
      { name: 'Costillas BBQ', quantity: 1 },
      { name: 'Gaseosa', quantity: 1 },
    ],
  },
  {
    offset: 1,
    total: 35000,
    customer: 'Laura Gómez',
    status: 'delivered',
    items: [
      { name: 'Trucha a la plancha', quantity: 1 },
      { name: 'Jugo natural', quantity: 1 },
    ],
  },
  {
    offset: 2,
    total: 61000,
    customer: 'Andrés Ruiz',
    status: 'delivered',
    items: [
      { name: 'Pechuga a la plancha', quantity: 2 },
      { name: 'Torta de tres leches', quantity: 1 },
    ],
  },
  {
    offset: 3,
    total: 28000,
    customer: 'Sara Méndez',
    status: 'on-route',
    items: [
      { name: 'Tabla de quesos', quantity: 1 },
      { name: 'Limonada de coco', quantity: 1 },
    ],
  },
  {
    offset: 4,
    total: 72000,
    customer: 'Juan Díaz',
    status: 'delivered',
    items: [
      { name: 'Bandeja paisa', quantity: 2 },
      { name: 'Gaseosa', quantity: 2 },
    ],
  },
  {
    offset: 5,
    total: 46000,
    customer: 'Valentina Cruz',
    status: 'delivered',
    items: [
      { name: 'Costillas BBQ', quantity: 1 },
      { name: 'Empanadas de pollo', quantity: 1 },
    ],
  },
  {
    offset: 6,
    total: 32000,
    customer: 'Nicolás Vera',
    status: 'delivered',
    items: [{ name: 'Bandeja paisa', quantity: 1 }],
  },
  {
    offset: 7,
    total: 51000,
    customer: 'Juliana Ortiz',
    status: 'delivered',
    items: [
      { name: 'Pechuga a la plancha', quantity: 1 },
      { name: 'Patacones con guacamole', quantity: 1 },
      { name: 'Jugo natural', quantity: 1 },
    ],
  },
  {
    offset: 9,
    total: 29000,
    customer: 'Felipe León',
    status: 'delivered',
    items: [
      { name: 'Empanadas de pollo', quantity: 2 },
      { name: 'Gaseosa', quantity: 1 },
    ],
  },
  {
    offset: 11,
    total: 68000,
    customer: 'Paula Ríos',
    status: 'delivered',
    items: [
      { name: 'Bandeja paisa', quantity: 1 },
      { name: 'Costillas BBQ', quantity: 1 },
    ],
  },
  {
    offset: 13,
    total: 42000,
    customer: 'David Mora',
    status: 'delivered',
    items: [
      { name: 'Trucha a la plancha', quantity: 1 },
      { name: 'Flan de coco', quantity: 1 },
    ],
  },
  {
    offset: 16,
    total: 37000,
    customer: 'Mónica Gil',
    status: 'delivered',
    items: [
      { name: 'Pechuga a la plancha', quantity: 1 },
      { name: 'Torta de tres leches', quantity: 1 },
    ],
  },
  {
    offset: 19,
    total: 83000,
    customer: 'Santiago Rey',
    status: 'delivered',
    items: [
      { name: 'Costillas BBQ', quantity: 2 },
      { name: 'Limonada de coco', quantity: 2 },
    ],
  },
  {
    offset: 23,
    total: 31000,
    customer: 'Isabella Pardo',
    status: 'delivered',
    items: [
      { name: 'Patacones con guacamole', quantity: 1 },
      { name: 'Empanadas de pollo', quantity: 1 },
    ],
  },
  {
    offset: 28,
    total: 58000,
    customer: 'Tomás Vega',
    status: 'delivered',
    items: [
      { name: 'Bandeja paisa', quantity: 1 },
      { name: 'Tabla de quesos', quantity: 1 },
      { name: 'Jugo natural', quantity: 1 },
    ],
  },
] as const;

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function shiftDate(dateKey: string, dayOffset: number): string {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + dayOffset);
  return localDateKey(date);
}

function makeDemoOrders(): ReportOrder[] {
  return DEMO_ORDER_SEEDS.map((seed, index) => ({
    id: String(1200 - index),
    date: shiftDate(TODAY, -seed.offset),
    customer: seed.customer,
    total: seed.total,
    status: seed.status,
    items: seed.items.map((item) => ({ ...item })),
  }));
}

@Component({
  selector: 'app-reports-page',
  styleUrl: './reports-page.component.css',
  templateUrl: './reports-page.component.html',
})
export class ReportsPageComponent {
  protected readonly today = TODAY;
  protected readonly startDate = signal(shiftDate(TODAY, -6));
  protected readonly endDate = signal(TODAY);
  protected readonly orders = signal(makeDemoOrders());
  protected readonly selectedPreset = computed(() => {
    if (this.endDate() !== TODAY) return '';
    if (this.startDate() === TODAY) return 'today';
    if (this.startDate() === shiftDate(TODAY, -6)) return 'week';
    if (this.startDate() === shiftDate(TODAY, -29)) return 'month';
    return '';
  });
  protected readonly rangeError = computed(() => {
    if (!this.startDate() || !this.endDate())
      return 'Selecciona ambas fechas para consultar el reporte.';
    const distance = dateDistance(this.startDate(), this.endDate());
    if (!Number.isFinite(distance)) return 'Selecciona fechas válidas para consultar el reporte.';
    if (this.startDate() > this.endDate())
      return 'La fecha inicial debe ser anterior a la fecha final.';
    if (this.endDate() > this.today) return 'La fecha final no puede ser posterior a hoy.';
    if (distance + 1 > 90)
      return 'El rango máximo de consulta es de 90 días, incluyendo ambas fechas.';
    return '';
  });
  protected readonly rangeValid = computed(() => this.rangeError() === '');
  protected readonly filteredOrders = computed(() => {
    if (!this.rangeValid()) return [];
    return this.orders().filter(
      (order) => order.date >= this.startDate() && order.date <= this.endDate(),
    );
  });
  protected readonly salesTotal = computed(() =>
    this.filteredOrders().reduce((total, order) => total + order.total, 0),
  );
  protected readonly orderCount = computed(() => this.filteredOrders().length);
  protected readonly deliveredCount = computed(
    () => this.filteredOrders().filter((order) => order.status === 'delivered').length,
  );
  protected readonly averageTicket = computed(() =>
    this.orderCount() > 0 ? this.salesTotal() / this.orderCount() : 0,
  );
  protected readonly dailySales = computed<DailySalesPoint[]>(() => {
    if (!this.rangeValid()) return [];
    const ordersByDate = new Map<string, number>();
    for (const order of this.filteredOrders()) {
      ordersByDate.set(order.date, (ordersByDate.get(order.date) ?? 0) + order.total);
    }

    const dayCount = dateDistance(this.startDate(), this.endDate()) + 1;
    const points = Array.from({ length: dayCount }, (_, index) => {
      const date = shiftDate(this.startDate(), index);
      return {
        date,
        label: DAY_FORMATTER.format(new Date(`${date}T12:00:00`)),
        sales: ordersByDate.get(date) ?? 0,
        height: 0,
      };
    });
    const peak = Math.max(...points.map((point) => point.sales), 1);
    return points.map((point) => ({
      ...point,
      height: point.sales === 0 ? 0 : Math.max(7, (point.sales / peak) * 100),
    }));
  });
  protected readonly bestSellers = computed<ProductSalesRow[]>(() => {
    const products = new Map<string, { quantity: number; sales: number }>();
    for (const order of this.filteredOrders()) {
      for (const item of order.items) {
        const current = products.get(item.name) ?? { quantity: 0, sales: 0 };
        products.set(item.name, {
          quantity: current.quantity + item.quantity,
          sales:
            current.sales +
            (item.quantity * order.total) /
              order.items.reduce((sum, line) => sum + line.quantity, 0),
        });
      }
    }

    const rows = [...products.entries()].map(([name, values]) => ({ name, ...values }));
    const peak = Math.max(...rows.map((row) => row.quantity), 1);
    return rows
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
      .map((row) => ({ ...row, share: (row.quantity / peak) * 100 }));
  });

  protected onStartDateChange(event: Event): void {
    this.startDate.set((event.target as HTMLInputElement).value);
  }

  protected onEndDateChange(event: Event): void {
    this.endDate.set((event.target as HTMLInputElement).value);
  }

  protected setRange(days: number): void {
    this.startDate.set(shiftDate(TODAY, -(days - 1)));
    this.endDate.set(TODAY);
  }

  protected formatCurrency(value: number): string {
    return `$${CURRENCY_FORMATTER.format(value)}`;
  }
}

function dateDistance(startDate: string, endDate: string): number {
  const parse = (key: string): number => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return NaN;
    const date = new Date(`${key}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === key
      ? date.getTime()
      : NaN;
  };
  return Math.round((parse(endDate) - parse(startDate)) / 86_400_000);
}
