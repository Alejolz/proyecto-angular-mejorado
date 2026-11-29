import { TestBed } from '@angular/core/testing';
import { AdminSessionService } from './admin-session.service';

describe('AdminSessionService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('starts signed out, opens a demo session, and signs out', () => {
    const session = TestBed.inject(AdminSessionService);

    expect(session.isAuthenticated()).toBe(false);
    session.signIn('operador@saborverde.demo');
    expect(session.isAuthenticated()).toBe(true);
    expect(session.userEmail()).toBe('operador@saborverde.demo');
    session.signOut();
    expect(session.isAuthenticated()).toBe(false);
    expect(session.userEmail()).toBeNull();
  });
});
