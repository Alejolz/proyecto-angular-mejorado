import { Component } from '@angular/core';

@Component({
  selector: 'app-restaurant-settings-page',
  template: `
    <section class="settings-page" aria-labelledby="settings-title">
      <p class="page-eyebrow">RESTAURANTE</p>
      <h1 id="settings-title">Datos del restaurante</h1>
      <p class="page-description">Aquí reuniremos la información pública, horarios y zonas de domicilio.</p>
      <div class="settings-placeholder" role="note">
        <span aria-hidden="true">⚙</span>
        <div><strong>Configuración pendiente</strong><p>Este espacio se conectará con los datos del restaurante cuando definamos la API y la persistencia.</p></div>
      </div>
    </section>
  `,
  styles: `
    :host { display: block; }
    .settings-page { padding-top: 25px; }
    .page-eyebrow { margin: 0 0 6px; color: #687680; font-size: 0.61rem; font-weight: 700; letter-spacing: 0.08em; }
    h1 { margin: 0; color: #26343f; font-family: var(--font-display); font-size: 1.8rem; font-weight: 600; }
    .page-description { margin: 8px 0 22px; color: #66737c; font-size: 0.74rem; }
    .settings-placeholder { display: flex; align-items: flex-start; gap: 12px; max-width: 650px; padding: 18px; border: 1px solid #dfe4e7; border-radius: 5px; background: #fff; }
    .settings-placeholder > span { color: #687680; font-size: 1rem; }
    .settings-placeholder strong { color: #33424d; font-size: 0.75rem; }
    .settings-placeholder p { margin: 5px 0 0; color: #66737c; font-size: 0.68rem; line-height: 1.5; }
  `,
})
export class RestaurantSettingsPageComponent {}
