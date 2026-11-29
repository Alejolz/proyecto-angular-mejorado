import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LEGAL_DOCUMENTS } from './legal-content';

@Component({
  selector: 'app-legal-page',
  imports: [RouterLink],
  template: `
    <article class="legal-page">
      <a class="back-link" routerLink="/">← Volver al inicio</a>
      <p class="eyebrow">TRANSPARENCIA</p>
      <h1>{{ document().title }}</h1>
      <p class="introduction">{{ document().introduction }}</p>
      <aside role="note">
        <strong>Documento provisional</strong>
        <p>
          Identidad de la empresa, contacto y fecha de vigencia pendientes. Esta página no acredita
          cumplimiento legal ni sustituye la revisión de la política definitiva.
        </p>
      </aside>
      @for (section of document().sections; track section.title) {
        <section>
          <h2>{{ section.title }}</h2>
          <p>{{ section.text }}</p>
        </section>
      }
      @if (documentKey() === 'privacy') {
        <p class="reference">
          Referencia para Colombia:
          <a
            href="https://sedeelectronica.sic.gov.co/transparencia/normativa/ley-estatutaria-1581-de-2012"
            target="_blank"
            rel="noopener noreferrer"
            >Ley 1581 de 2012 en la Superintendencia de Industria y Comercio ↗</a
          >.
        </p>
      }
      <nav aria-label="Documentos relacionados">
        <a routerLink="/privacidad">Tratamiento de datos</a
        ><a routerLink="/terminos">Términos de uso</a
        ><a routerLink="/cookies">Cookies y tecnologías</a>
      </nav>
    </article>
  `,
  styles: `
    :host {
      display: block;
    }
    .legal-page {
      max-width: 850px;
      margin: auto;
      padding: 60px 6vw 90px;
    }
    a {
      color: #944024;
      text-underline-offset: 4px;
    }
    a:focus-visible {
      outline: 3px solid #b74726;
      outline-offset: 5px;
    }
    .back-link {
      font-size: 13px;
      text-decoration: none;
    }
    .eyebrow {
      font-size: 10px;
      letter-spacing: 2px;
      margin-top: 55px;
    }
    h1 {
      font-size: clamp(32px, 5vw, 52px);
      line-height: 1.1;
      letter-spacing: -2px;
      font-weight: 500;
      margin: 20px 0;
    }
    p {
      font-size: 14px;
      line-height: 1.9;
      color: #57634f;
    }
    .introduction {
      font-size: 16px;
    }
    aside {
      background: #ece9dc;
      border-left: 3px solid #b74726;
      padding: 22px;
      margin: 30px 0 45px;
    }
    aside strong {
      font-size: 13px;
    }
    aside p {
      margin-bottom: 0;
      font-size: 12px;
    }
    h2 {
      font-size: 19px;
      font-weight: 500;
      letter-spacing: -0.4px;
      margin: 34px 0 12px;
    }
    .reference {
      padding-top: 25px;
      border-top: 1px solid #d7ddce;
      font-size: 12px;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin-top: 35px;
      font-size: 12px;
    }
  `,
})
export class LegalPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly data = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  readonly documentKey = computed(() => this.data()['document'] as string);
  readonly document = computed(
    () => LEGAL_DOCUMENTS[this.documentKey()] ?? LEGAL_DOCUMENTS['privacy'],
  );
}
