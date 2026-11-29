import { CourierDirectoryStore, NewCourier } from './courier-directory.store';

describe('CourierDirectoryStore', () => {
  it('rejects blank profiles and phones without enough digits at the state boundary', () => {
    const store = new CourierDirectoryStore();
    const courier: NewCourier = {
      name: 'Alex',
      phone: '+57 (300) 555-0101',
      transport: 'Moto',
      zone: 'Norte',
    };
    expect(store.addCourier({ ...courier, name: '  ' })).toBe(false);
    expect(store.addCourier({ ...courier, phone: '-------' })).toBe(false);
    expect(store.addCourier({ ...courier, zone: '  ' })).toBe(false);
    expect(store.couriers()).toHaveLength(3);
    expect(store.addCourier({ ...courier, name: ' Alex ' })).toBe(true);
    expect(store.couriers().at(-1)!.name).toBe('Alex');
    expect(store.activeCount()).toBe(3);
  });
});
