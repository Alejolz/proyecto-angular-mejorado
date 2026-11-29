import { Component, computed, effect, inject, signal } from '@angular/core';
import {
  FormField,
  FormRoot,
  disabled,
  form,
  maxLength,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { RestaurantCatalogStore } from '../../../core/restaurant-catalog.store';
import { WhatsAppSettings, WhatsAppSettingsStore } from './whatsapp-settings.store';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-whatsapp-messaging-settings-page',
  styleUrl: './whatsapp-messaging-settings-page.component.css',
  templateUrl: './whatsapp-messaging-settings-page.component.html',
})
export class WhatsAppMessagingSettingsPageComponent {
  private readonly settingsStore = inject(WhatsAppSettingsStore);
  private readonly catalog = inject(RestaurantCatalogStore);

  protected readonly restaurant = this.catalog.restaurant;
  protected readonly savedMessage = signal(false);
  protected readonly settingsModel = signal<WhatsAppSettings>({ ...this.settingsStore.settings() });
  protected readonly settingsForm = form(
    this.settingsModel,
    (path) => {
      disabled(path.welcomeMessage, { when: ({ valueOf }) => !valueOf(path.welcomeEnabled) });
      disabled(path.afterHoursMessage, { when: ({ valueOf }) => !valueOf(path.afterHoursEnabled) });
      disabled(path.openingTime, { when: ({ valueOf }) => !valueOf(path.afterHoursEnabled) });
      disabled(path.closingTime, { when: ({ valueOf }) => !valueOf(path.afterHoursEnabled) });
      required(path.welcomeMessage, { message: 'Escribe el mensaje de bienvenida.' });
      minLength(path.welcomeMessage, 10, {
        message: 'El mensaje debe tener al menos 10 caracteres.',
      });
      maxLength(path.welcomeMessage, 500, { message: 'El mensaje admite hasta 500 caracteres.' });
      required(path.afterHoursMessage, { message: 'Escribe el mensaje para fuera de horario.' });
      maxLength(path.afterHoursMessage, 500, {
        message: 'El mensaje admite hasta 500 caracteres.',
      });
      validate(path.welcomeMessage, ({ value }) =>
        value().trim().length >= 10
          ? null
          : { kind: 'text', message: 'Escribe al menos 10 caracteres de contenido en el saludo.' },
      );
      validate(path.afterHoursMessage, ({ value }) =>
        value().trim()
          ? null
          : { kind: 'text', message: 'Escribe contenido para la respuesta fuera de horario.' },
      );
      for (const time of [path.openingTime, path.closingTime]) {
        required(time, { message: 'Selecciona una hora.' });
        pattern(time, /^([01]\d|2[0-3]):[0-5]\d$/, { message: 'Selecciona una hora válida.' });
      }
      validate(path.closingTime, ({ value, valueOf }) =>
        value() === valueOf(path.openingTime)
          ? { kind: 'schedule', message: 'Las horas de apertura y cierre deben ser diferentes.' }
          : null,
      );
    },
    {
      submission: {
        action: async (field) => {
          this.settingsStore.saveSettings(field().value());
          this.savedMessage.set(true);
        },
      },
    },
  );

  protected readonly menuUrl = computed(
    () => `${window.location.origin}/r/${this.restaurant.slug}`,
  );
  protected readonly welcomePreview = computed(() =>
    this.settingsModel()
      .welcomeMessage.replaceAll('{restaurantName}', this.restaurant.name)
      .replaceAll('{menuUrl}', this.settingsModel().includeMenuLink ? this.menuUrl() : ''),
  );

  constructor() {
    effect(() => {
      this.settingsModel();
      this.savedMessage.set(false);
    });
  }

  protected dismissSavedMessage(): void {
    this.savedMessage.set(false);
  }
}
