import {
  CdkDrag,
  CdkDragDrop,
  CdkDragHandle,
  CdkDropList,
  CdkDropListGroup,
} from '@angular/cdk/drag-drop';
import { Component, computed, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { FormField, FormRoot, form, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { DeliveryBoardStore, DeliveryOrder, OrderColumn } from './delivery-board.store';
import { isValidText } from '../../../core/input-validation';
import { CourierDirectoryStore } from '../couriers/courier-directory.store';

interface StatusFormModel {
  title: string;
}

const NEXT_STATUS: Record<string, string> = {
  received: 'preparing',
  preparing: 'on-route',
  'on-route': 'delivered',
};

const CURRENCY_FORMATTER = new Intl.NumberFormat('es-CO');

interface OrderColumnView extends OrderColumn {
  orders: DeliveryOrder[];
}

@Component({
  imports: [CdkDrag, CdkDragHandle, CdkDropList, CdkDropListGroup, FormField, FormRoot, RouterLink],
  selector: 'app-delivery-pos-page',
  styleUrl: './delivery-pos-page.component.css',
  templateUrl: './delivery-pos-page.component.html',
})
export class DeliveryPosPageComponent {
  private readonly board = inject(DeliveryBoardStore);
  private readonly courierDirectory = inject(CourierDirectoryStore);

  @ViewChild('courierAssignmentDialog')
  private readonly courierAssignmentDialog!: ElementRef<HTMLDialogElement>;

  protected readonly orders = this.board.orders;
  protected readonly statuses = this.board.statuses;
  protected readonly showDelivered = signal(false);
  protected readonly pendingAcceptance = signal<{ orderId: string; targetStatus: string } | null>(
    null,
  );
  protected readonly selectedCourierId = signal('');
  protected readonly couriers = computed(() =>
    this.courierDirectory.couriers().filter((courier) => courier.active),
  );
  protected readonly pendingOrder = computed(() => {
    const orderId = this.pendingAcceptance()?.orderId;
    return this.orders().find((order) => order.id === orderId) ?? null;
  });
  protected readonly statusModel = signal<StatusFormModel>({ title: '' });
  protected readonly statusForm = form(
    this.statusModel,
    (path) => {
      validate(path.title, ({ value }) => {
        const title = value();
        if (!isValidText(title, 2, 32))
          return { kind: 'title', message: 'Escribe un estado de 2 a 32 caracteres.' };
        return this.statuses().some(
          (status) => status.title.toLocaleLowerCase('es') === title.trim().toLocaleLowerCase('es'),
        )
          ? { kind: 'duplicate', message: 'Ya existe un estado con ese nombre.' }
          : null;
      });
    },
    {
      submission: {
        action: async (field) => {
          this.board.addStatus(field().value().title);
          this.statusModel.set({ title: '' });
        },
      },
    },
  );

  protected readonly visibleStatuses = computed(() =>
    this.statuses().filter((status) => !status.isDelivered || this.showDelivered()),
  );
  protected readonly columns = computed<OrderColumnView[]>(() =>
    this.visibleStatuses().map((column) => ({
      ...column,
      orders: this.orders().filter((order) => order.status === column.id),
    })),
  );
  protected readonly activeOrderCount = computed(
    () => this.orders().filter((order) => order.status !== 'delivered').length,
  );
  protected readonly deliveredCount = computed(
    () => this.orders().filter((order) => order.status === 'delivered').length,
  );

  protected onDrop(event: CdkDragDrop<string, string, string>): void {
    const orderId = event.item.data;
    const targetStatus = event.container.data;
    if (event.previousContainer === event.container || targetStatus === 'received') return;
    this.transitionOrder(orderId, targetStatus);
  }

  protected advanceOrder(orderId: string): void {
    const order = this.orders().find((item) => item.id === orderId);
    const nextStatus = order ? NEXT_STATUS[order.status] : undefined;
    if (nextStatus) this.transitionOrder(orderId, nextStatus);
  }

  protected toggleDelivered(): void {
    this.showDelivered.update((visible) => !visible);
  }

  protected courierName(courierId: string | undefined): string | null {
    if (!courierId) return null;
    return (
      this.courierDirectory.couriers().find((courier) => courier.id === courierId)?.name ?? null
    );
  }

  protected selectCourier(event: Event): void {
    this.selectedCourierId.set((event.target as HTMLSelectElement).value);
  }

  protected confirmCourierAssignment(): void {
    const pending = this.pendingAcceptance();
    const courier = this.couriers().find((item) => item.id === this.selectedCourierId());
    if (!pending || !courier) return;

    this.board.updateOrderStatus(pending.orderId, pending.targetStatus, courier.id);
    this.pendingAcceptance.set(null);
    const dialog = this.courierAssignmentDialog.nativeElement;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  protected cancelCourierAssignment(): void {
    this.pendingAcceptance.set(null);
    this.selectedCourierId.set('');
    const dialog = this.courierAssignmentDialog.nativeElement;
    if (dialog.open && typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  protected handleDialogCancel(): void {
    this.pendingAcceptance.set(null);
    this.selectedCourierId.set('');
  }

  private transitionOrder(orderId: string, targetStatus: string): void {
    const order = this.orders().find((item) => item.id === orderId);
    if (
      !order ||
      order.status === targetStatus ||
      order.status === 'delivered' ||
      targetStatus === 'received' ||
      !this.statuses().some((status) => status.id === targetStatus)
    )
      return;

    if (order.status === 'received') {
      this.beginCourierAssignment(orderId, targetStatus);
      return;
    }

    this.board.updateOrderStatus(orderId, targetStatus);
  }

  private beginCourierAssignment(orderId: string, targetStatus: string): void {
    const availableCouriers = this.couriers();
    this.selectedCourierId.set(availableCouriers[0]?.id ?? '');
    this.pendingAcceptance.set({ orderId, targetStatus });
    const dialog = this.courierAssignmentDialog.nativeElement;
    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
  }

  protected changeOrderStatus(orderId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.transitionOrder(orderId, select.value);
    select.value = this.orders().find((order) => order.id === orderId)?.status ?? '';
  }

  protected formatPrice(price: number): string {
    return `$${CURRENCY_FORMATTER.format(price)}`;
  }
}
