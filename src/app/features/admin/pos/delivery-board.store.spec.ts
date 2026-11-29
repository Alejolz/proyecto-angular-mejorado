import { DeliveryBoardStore } from './delivery-board.store';

describe('DeliveryBoardStore', () => {
  it('rejects nonexistent targets and accepting a new order without a courier', () => {
    const store = new DeliveryBoardStore();
    expect(store.updateOrderStatus('1042', 'missing', 'courier-1')).toBe(false);
    expect(store.updateOrderStatus('1042', 'preparing')).toBe(false);
    expect(store.orders().find((order) => order.id === '1042')!.status).toBe('received');
    expect(store.updateOrderStatus('1042', 'preparing', 'courier-1')).toBe(true);
    expect(store.updateOrderStatus('1042', 'received')).toBe(false);
    expect(store.updateOrderStatus('1038', 'preparing')).toBe(false);
  });

  it('prevents empty and duplicate statuses while preserving valid custom states', () => {
    const store = new DeliveryBoardStore();
    expect(store.addStatus('  ')).toBe(false);
    expect(store.addStatus(' nuevos ')).toBe(false);
    expect(store.addStatus(' Revisión ')).toBe(true);
    expect(store.statuses().at(-2)!.title).toBe('Revisión');
    expect(store.updateOrderStatus('1041', store.statuses().at(-2)!.id)).toBe(true);
  });
});
