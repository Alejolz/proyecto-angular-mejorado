import { computed, Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AdminSessionService {
  private readonly userEmailState = signal<string | null>(null);

  readonly userEmail = this.userEmailState.asReadonly();
  readonly isAuthenticated = computed(() => this.userEmailState() !== null);

  signIn(email: string): void {
    this.userEmailState.set(email.trim().toLowerCase());
  }

  signOut(): void {
    this.userEmailState.set(null);
  }
}
