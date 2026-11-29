# Sitio corporativo

`/` presenta la empresa bajo el nombre provisional **Plataforma**. El panel permanece en `/admin` y las cartas de restaurantes en `/r/:slug`.

- `website-layout.component.*`: navegación y footer compartidos.
- `home-page.component.*`: portada, ilustraciones HTML/CSS, animaciones de entrada y preguntas frecuentes.
- `legal-page.component.ts` y `legal-content.ts`: documentos de privacidad, términos y cookies.
- `website-routing.spec.ts`: navegación de portada, acceso administrativo, carta y documentos.

La vista ilustrativa usa Simple Sabor como ejemplo de restaurante independiente. El botón de demostración apunta al catálogo existente `/r/sabor-verde`; este cambio no renombra el catálogo ni su slug.

Antes de publicar comercialmente:

1. Sustituir la marca provisional en el layout, documentos, títulos de rutas e `index.html`.
2. Añadir los perfiles oficiales de redes sociales; hoy aparecen como texto «Próximamente», sin enlaces ficticios.
3. Completar razón social, identificación, domicilio, contacto de privacidad, soporte, vigencia, plazos y proveedores. Revisar legalmente los documentos según las operaciones reales. La referencia colombiana consultada es la [Ley 1581 de 2012, publicada por la SIC](https://sedeelectronica.sic.gov.co/transparencia/normativa/ley-estatutaria-1581-de-2012).
4. Revisar carga de Google Fonts, imágenes de Unsplash, registros del alojamiento y cualquier seguimiento incorporado después. No se ha añadido un banner de consentimiento sin un inventario de tecnologías que lo justifique.
5. Verificar en navegador escritorio/móvil, teclado, zoom y movimiento reducido. La animación usa IntersectionObserver, respeta movimiento reducido y conserva el contenido visible si no hay soporte.

El sitio continúa con renderizado cliente (CSR). Esta portada no implementa SSR ni metadatos sociales dinámicos por restaurante.
