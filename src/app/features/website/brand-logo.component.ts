import { Component } from '@angular/core';

/** Logotipo de Savor Ya: burbuja de chat con un plato humeante y el nombre en cursiva. */
@Component({
  selector: 'app-brand-logo',
  template: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#031e2c"
        d="M15 2H33C41 2 46 7 46 15V27C46 35 41 40 33 40H18L5 47L8 37C4 35 2 31.5 2 27V15C2 7 7 2 15 2Z"
      />
      <path fill="#a0eba1" d="M11 23H37C37 30.5 31.2 35 24 35C16.8 35 11 30.5 11 23Z" />
      <path
        fill="none"
        stroke="#4cc7ae"
        stroke-width="3.2"
        stroke-linecap="round"
        d="M19.5 9C16.5 12.5 22.5 14.5 19.5 18.5M28.5 9C25.5 12.5 31.5 14.5 28.5 18.5"
      />
    </svg>
    <span class="name" aria-hidden="true">savor<span>ya</span></span>
  `,
  host: { role: 'img', 'aria-label': 'Savor Ya' },
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.28em;
      line-height: 1;
      white-space: nowrap;
    }
    svg {
      width: 1.3em;
      height: 1.3em;
    }
    .name {
      padding-bottom: 0.12em;
      color: #031e2c;
      font-family: 'Fraunces', Georgia, serif;
      font-size: 1.12em;
      font-style: italic;
      font-weight: 800;
      font-variation-settings:
        'SOFT' 100,
        'opsz' 144;
      letter-spacing: -0.035em;
    }
    .name span {
      color: #186b87;
    }
  `,
})
export class BrandLogoComponent {}
