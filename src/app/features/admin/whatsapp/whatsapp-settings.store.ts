import { Injectable, signal } from '@angular/core';

export interface WhatsAppSettings {
  welcomeEnabled: boolean;
  welcomeMessage: string;
  includeMenuLink: boolean;
  afterHoursEnabled: boolean;
  afterHoursMessage: string;
  openingTime: string;
  closingTime: string;
  orderReceivedEnabled: boolean;
  orderAcceptedEnabled: boolean;
  courierAssignedEnabled: boolean;
  orderDeliveredEnabled: boolean;
}

export const DEFAULT_WHATSAPP_SETTINGS: WhatsAppSettings = {
  welcomeEnabled: true,
  welcomeMessage: '¡Hola! 👋 Bienvenido a {restaurantName}. Para ver nuestra carta y hacer tu pedido, ingresa aquí:',
  includeMenuLink: true,
  afterHoursEnabled: false,
  afterHoursMessage: '¡Gracias por escribir a {restaurantName}! En este momento estamos cerrados. Puedes consultar la carta aquí: {menuUrl}',
  openingTime: '09:00',
  closingTime: '21:00',
  orderReceivedEnabled: true,
  orderAcceptedEnabled: true,
  courierAssignedEnabled: true,
  orderDeliveredEnabled: false,
};

@Injectable({ providedIn: 'root' })
export class WhatsAppSettingsStore {
  private readonly settingsState = signal<WhatsAppSettings>(DEFAULT_WHATSAPP_SETTINGS);

  readonly settings = this.settingsState.asReadonly();
  readonly connectionStatus = signal<'not-connected'>('not-connected').asReadonly();

  saveSettings(settings: WhatsAppSettings): void {
    this.settingsState.set({ ...settings });
  }
}
