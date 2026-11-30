# Mejoras recomendadas

## Alcance del análisis

Este documento parte del estado actual del repositorio, no de una arquitectura hipotética. La aplicación es hoy un prototipo Angular 22 con dos experiencias dentro del mismo frontend:

- carta pública en `/r/:slug`;
- panel administrativo bajo `/admin`;
- datos, sesión, pedidos, domiciliarios y configuración guardados solo en memoria;
- apertura de WhatsApp mediante `wa.me`, sin crear un pedido persistido;
- sin backend, base de datos, almacenamiento de imágenes ni integración real con Meta.

La base del frontend es adecuada para continuar: usa componentes standalone, signals, rutas lazy-loaded, formularios validados y una separación razonable por funcionalidades. No hace falta reescribirla ni dividirla en dos aplicaciones en esta etapa.

Validación realizada el 26 de septiembre de 2026:

- `npm test -- --watch=false`: 22 pruebas aprobadas de 22;
- `npm run build`: compilación de producción correcta;
- bundle inicial: 258,93 kB sin comprimir, aproximadamente 72,36 kB transferidos;
- no se encontraron pruebas E2E, auditoría AXE automatizada, lint ni flujo de CI.

## Resumen de prioridades

| Prioridad | Mejora | Motivo principal |
| --- | --- | --- |
| P0 | SSR dinámico para `/r/:slug` y metadatos Open Graph | El enlace compartido por WhatsApp necesita HTML y metadatos específicos del restaurante sin depender de JavaScript. |
| P0 | Backend y contrato real de carta por slug | La ruta actualmente ignora el slug y siempre muestra los mismos datos de ejemplo. |
| P0 | Autenticación y aislamiento multi-tenant de extremo a extremo | El guard y la sesión actuales solo simulan seguridad en el navegador. |
| P0 | Definir si el pedido se persiste antes de abrir WhatsApp | Hoy no existe trazabilidad, validación de precios ni garantía de recepción. |
| P0 | Subida segura y optimización de imágenes | El formulario acepta una URL arbitraria y no existe almacenamiento controlado. |
| P1 | Caché y rate limiting para la API pública | La carta será anónima, muy consultada y susceptible a abuso. |
| P1 | Política estable de slugs y redirecciones | Evita romper enlaces ya compartidos y mezclar identidades de restaurantes. |
| P1 | Estados de interfaz, errores y observabilidad | Faltan carga, error, restaurante inexistente, carta vacía y diagnóstico operativo. |
| P1 | Pruebas de integración, E2E, accesibilidad y CI | Las pruebas actuales cubren principalmente renderizado y caminos felices. |
| P2 | Completar administración, borradores y auditoría | Varias pantallas y reglas siguen siendo demostrativas o parciales. |

## P0: imprescindible antes de usar datos o clientes reales

### 1. SSR para `/r/:slug`, no CSR puro

**Se acepta la propuesta. Es el hueco técnico más importante del canal público.**

Evidencia actual:

- `package.json` no incluye soporte de Angular SSR;
- `angular.json` solo configura la entrada de navegador;
- `src/index.html` contiene un título y una descripción fijos de Sabor Verde, sin `og:title`, `og:description`, `og:image`, `og:url`, Twitter Cards ni canonical dinámico;
- la ruta `/r/:slug` carga el componente público, pero este no lee el parámetro y usa siempre el singleton con datos de demostración.

WhatsApp y otros rastreadores construyen la vista previa a partir del HTML servido. Una SPA exclusivamente CSR puede devolverles el shell vacío y metadatos genéricos antes de que Angular ejecute JavaScript.

Recomendación:

- incorporar Angular SSR/hybrid rendering;
- renderizar `/r/:slug` en servidor y mantener `/admin/**` en modo cliente;
- obtener la carta publicada en el servidor usando el slug de la ruta;
- generar por restaurante `title`, `description`, canonical y metadatos Open Graph, especialmente una imagen absoluta con dimensiones y formato apropiados;
- devolver un `404` real para slug inexistente y un estado explícito para restaurante suspendido o sin carta publicada;
- hidratar en el navegador sin repetir innecesariamente la consulta hecha por el servidor;
- colocar CDN o caché delante de la respuesta SSR cuando exista tráfico real.

El prerender estático solo conviene si el número de restaurantes es pequeño y el despliegue puede regenerar todas las rutas al publicar. Como los slugs serán dinámicos, SSR con caché o regeneración bajo demanda escala mejor que reconstruir toda la aplicación por cada cambio de carta.

Criterios de aceptación:

- `curl https://dominio/r/un-slug` devuelve nombre, descripción y Open Graph de ese restaurante en el HTML inicial;
- la vista previa de WhatsApp usa su nombre e imagen, no valores genéricos;
- el panel administrativo sigue siendo CSR y no expone contenido privado en HTML;
- los estados 404, suspendido y sin publicación se distinguen correctamente.

### 2. Conectar la ruta pública a una API real y tipada

La arquitectura documentada dice que el slug identifica el restaurante, pero la implementación todavía no cumple ese contrato. Se recomienda:

- crear un cliente HTTP dedicado para `GET /api/public/restaurants/{slug}/menu`;
- leer `slug` desde `ActivatedRoute` y volver a cargar/cancelar correctamente si cambia dentro de la misma navegación;
- separar DTO de API, modelo de dominio y estado de interfaz;
- representar de forma explícita `loading`, `ready`, `empty`, `not-found`, `suspended` y `error`;
- exponer únicamente categorías y productos publicados/disponibles y la configuración pública necesaria;
- eliminar el redirect comodín hacia Sabor Verde en producción: una URL inválida no debe hacerse pasar por otro restaurante;
- versionar el contrato o, al menos, validarlo con pruebas de contrato entre frontend y backend.

No conviene que el componente público conozca detalles de PostgreSQL, S3 o Meta. Debe depender de un contrato público estable.

### 3. Autenticación real y enforcement multi-tenant también en base de datos

**Se acepta la propuesta y ya está parcialmente anticipada en `diseño de base de datos.md`.** Debe tratarse como requisito verificable, no solo como recomendación documental.

El estado actual acepta cualquier correo y contraseña de ocho caracteres, conserva el usuario en una signal y lo pierde al recargar. El guard de Angular solo controla navegación; no protege datos ni endpoints.

Recomendación por capas:

1. Usar un proveedor de identidad real y una sesión segura. Si se usan cookies, deben ser `HttpOnly`, `Secure` y con una política `SameSite` definida; también debe resolverse CSRF según el mecanismo de autenticación elegido.
2. En cada endpoint privado, derivar usuario, membresía, rol y restaurante desde la identidad verificada. Nunca autorizar con un `restaurantId` o slug enviado por el navegador.
3. Mantener `restaurant_id` en toda entidad de negocio y usar FKs compuestas como `(restaurant_id, foreign_id)` para impedir referencias cruzadas.
4. Evaluar PostgreSQL Row-Level Security como defensa adicional. Debe probarse con el pool de conexiones y el contexto por transacción; no sustituye la autorización del backend.
5. Crear pruebas negativas con dos restaurantes: lectura, edición, asignación de domiciliario, reporte, plantilla y pedido del tenant A deben ser inaccesibles para el tenant B.

También se necesitan autorización por rol, revocación de sesiones, rate limiting del login, política de contraseñas/MFA según el proveedor y auditoría de acciones administrativas sensibles.

### 4. Integridad e idempotencia del pedido

**Se acepta la observación, con una precisión:** mientras el flujo solo abra `wa.me`, no existe una operación de creación que pueda hacerse idempotente. Lo correcto en la Etapa 1 es declarar el riesgo; la idempotencia pasa a ser obligatoria cuando exista `POST /orders`.

Hoy el navegador calcula el total y abre WhatsApp. Esto implica:

- el POS no recibe el pedido;
- no hay número de orden, historial ni evidencia de que el mensaje se envió;
- recargar o repetir la acción puede producir mensajes duplicados;
- precio, promoción, disponibilidad y domicilio no están validados por el servidor;
- un mensaje cerrado, perdido o no enviado no deja registro recuperable.

Hay que elegir explícitamente uno de estos modos:

- **MVP conversacional:** WhatsApp es el único canal. La interfaz debe comunicar que es un resumen no confirmado y la documentación debe reconocer que no hay trazabilidad.
- **MVP con registro, recomendado antes de operar el POS:** el frontend crea primero el pedido y luego abre WhatsApp con el número y resumen devueltos por el servidor.

Para el segundo modo:

- enviar un `Idempotency-Key` estable por intento de compra;
- imponer unicidad por restaurante y clave, y devolver el mismo resultado ante un reintento equivalente;
- rechazar la reutilización de la clave con un payload diferente;
- recalcular precios, promociones, disponibilidad y tarifa en backend;
- crear pedido, líneas, promociones y primer evento de estado en una sola transacción;
- nunca considerar la apertura de `wa.me` como prueba de entrega o confirmación;
- deduplicar también webhooks de Meta por el identificador externo del evento.

### 5. Carga segura de imágenes

**Se acepta la propuesta.** El diseño de base de datos ya recomienda S3 con URL prefirmada, pero el frontend actual permite guardar cualquier URL `http/https`.

Flujo recomendado:

1. El panel solicita al backend una autorización de subida para un nombre, tamaño y tipo declarados.
2. El backend valida permisos, límites y cuota del restaurante, y emite una URL prefirmada de corta duración con una key generada por el servidor.
3. El navegador sube directamente al almacenamiento de objetos.
4. Un proceso valida el tipo real por contenido, tamaño, dimensiones y decodificación; elimina metadatos innecesarios, normaliza orientación y crea variantes WebP/AVIF más miniatura.
5. La aplicación guarda la object key y metadatos, no una URL externa arbitraria ni el binario en PostgreSQL.
6. La CDN sirve únicamente archivos validados con una política de caché larga y nombres versionados.

Además:

- limitar formatos y tamaño tanto antes como después de la subida;
- evitar SVG no confiable o sanearlo de forma específica;
- no permitir que una URL proporcionada por el usuario se use para descargas del servidor, para evitar SSRF;
- mostrar placeholder y recuperación ante imagen dañada;
- exigir texto alternativo editable cuando la imagen aporte información.

## P1: necesario para una primera producción estable

### 6. Caché y rate limiting del endpoint público

**Se acepta la propuesta.** `GET /api/public/restaurants/{slug}/menu` será público, anónimo y repetitivo.

Para caché:

- devolver `Cache-Control`, `ETag` o `Last-Modified`;
- usar TTL corto en navegador y `s-maxage` mayor en CDN/API, o invalidar por evento al publicar;
- incluir slug y versión/idioma relevante en la clave;
- no mezclar contenido borrador o privado en la respuesta cacheable;
- aplicar `stale-while-revalidate` si la infraestructura elegida lo soporta;
- invalidar tanto JSON como HTML SSR y metadatos cuando cambie nombre, estado, imagen o carta publicada.

Para abuso:

- limitar por IP y ruta/slug con ráfaga tolerable, respondiendo `429` y `Retry-After`;
- establecer límites más estrictos para login, creación de pedidos, URLs prefirmadas y webhooks que para la lectura de la carta;
- imponer límites de paginación/tamaño aunque inicialmente la carta se entregue completa;
- añadir WAF/bot protection solo cuando métricas reales lo justifiquen, sin bloquear clientes móviles legítimos;
- registrar métricas agregadas, evitando convertir logs en una colección innecesaria de datos personales.

### 7. Política de slugs

**Se acepta la propuesta.** Debe decidirse antes de publicar enlaces reales.

Política sugerida:

- normalizar a minúsculas, ASCII, guiones simples y longitud limitada;
- definir palabras reservadas como `admin`, `api`, `login`, `assets` y `www`;
- garantizar unicidad sin distinguir mayúsculas;
- no reutilizar inmediatamente un slug que perteneció a otro restaurante;
- permitir cambio solo a usuarios autorizados y registrar auditoría;
- conservar alias históricos en una tabla `restaurant_slug_aliases`;
- redirigir un alias antiguo al slug canónico con `301` cuando el cambio sea permanente;
- detectar ciclos y garantizar que cada alias pertenezca al mismo restaurante;
- actualizar canonical, sitemap y caché al cambiarlo.

Si el negocio prefiere simplicidad, también es válida una política de slug inmutable después de la primera publicación. Lo importante es no dejar el comportamiento indefinido.

### 8. Publicación, archivado y concurrencia administrativa

El editor actual modifica inmediatamente el mismo store que usa la carta pública y elimina elementos físicamente. Antes de persistirlo se recomienda:

- separar borrador de versión publicada;
- añadir previsualización y una operación explícita de publicar;
- archivar productos, categorías, domiciliarios y estados ya referenciados, en vez de borrarlos;
- permitir edición y reordenamiento, no solo alta, pausa y eliminación;
- usar control de concurrencia optimista (`version`/`updated_at` o ETag) para no sobrescribir cambios de otra sesión;
- registrar quién publicó, qué cambió y cuándo;
- hacer transaccionales las transiciones de pedido y asignación de domiciliario;
- validar en servidor las transiciones permitidas, aunque el drag-and-drop sugiera otra cosa en el cliente.

### 9. Estados de interfaz y manejo consistente de errores

La carta necesita diseños y comportamiento para:

- carga inicial y navegación entre slugs;
- carta vacía;
- producto que deja de estar disponible mientras está en el carrito;
- restaurante inexistente, suspendido o fuera de horario;
- pérdida de red, timeout y reintento;
- fallo al crear el pedido o al abrir WhatsApp;
- cambio de precio o tarifa detectado al confirmar.

El panel necesita mensajes no ambiguos de guardado, errores por campo provenientes de la API, reintentos seguros y prevención de dobles envíos. Los errores técnicos no deben exponer consultas SQL, tokens ni detalles internos.

### 10. Observabilidad, privacidad y recuperación

Antes de operar pedidos reales:

- usar logs estructurados con `requestId`, `restaurantId` interno y `orderId`, sin tokens ni contenido completo de mensajes;
- medir latencia, tasa de error, caché, creación duplicada de pedidos, colas/webhooks, conexiones a base y fallos de subida;
- configurar alertas con acciones concretas y trazas entre API, worker y servicios externos;
- habilitar backups y recuperación a un punto en el tiempo, y ensayar restauraciones;
- definir retención y borrado de nombres, teléfonos, direcciones, conversaciones e imágenes;
- documentar finalidad y consentimiento cuando se usen mensajes con fines de marketing;
- gestionar secretos en un servicio dedicado y rotarlos; nunca exponer credenciales de Meta, AWS o base de datos en Angular.

### 11. Pruebas y CI

Las 22 pruebas actuales pasan, pero son unitarias y se concentran en creación/renderizado y caminos felices. Añadir:

- pruebas de contrato del menú público y errores por slug;
- pruebas unitarias del texto y URL generados para WhatsApp, incluyendo caracteres, cantidades, regalo y zona;
- pruebas de carga, error, reintento y cambios de disponibilidad/precio;
- pruebas multi-tenant negativas y de autorización por rol;
- pruebas de idempotencia, concurrencia y transiciones de pedido;
- E2E móvil para abrir carta, construir carrito, confirmar y entrar/salir del panel;
- AXE automatizado y revisión manual de teclado, lector de pantalla, zoom y contraste;
- pruebas del HTML SSR y metadatos sin ejecutar JavaScript;
- verificación de migraciones hacia delante y restauración de backup.

Incorporar un flujo de CI para ejecutar formato, lint, type-check/build, unitarias y E2E esenciales. Añadir presupuestos específicos para la ruta pública y monitorear Core Web Vitals con datos reales, no solo el tamaño total del build.

## P2: evolución funcional después de cerrar la base

### 12. Accesibilidad del carrito y del tablero

La implementación ya incluye etiquetas, foco visible y varios atributos ARIA. Quedan revisiones importantes:

- en móvil, tratar el carrito como diálogo: mover el foco al abrir, atraparlo mientras está activo, cerrar con Escape, restaurar el foco y bloquear el scroll de fondo;
- anunciar confirmaciones y errores sin producir mensajes repetitivos por exceso de regiones `aria-live`;
- asegurar una alternativa completa por teclado a arrastrar tarjetas del POS;
- revisar tamaños táctiles, contraste y comportamiento a 200 %/400 % de zoom;
- respetar `prefers-reduced-motion` en todas las animaciones futuras.

### 13. Rendimiento y entrega del frontend

La carga diferida ya funciona y el bundle actual está dentro del presupuesto. Las siguientes mejoras deben guiarse por medición:

- alojar las fuentes localmente o definir una estrategia de consentimiento/privacidad y fallback; no depender de Google Fonts para renderizar la carta;
- servir imágenes propias responsivas desde CDN, con `srcset/sizes`, dimensiones conocidas y formatos modernos;
- conservar como `priority` solo el recurso LCP real;
- añadir CSP, `Referrer-Policy`, `Permissions-Policy`, HSTS y headers contra sniffing/clickjacking en el servidor/CDN;
- analizar por separado el bundle y Web Vitals de `/r/:slug`, porque es la ruta crítica de conversión.

No se recomienda añadir PWA/offline, microfrontends o un gestor de estado más complejo sin una necesidad medida.

### 14. Completar funciones administrativas pendientes

- implementar datos del restaurante, horarios y zonas, hoy mostrados como placeholder;
- conectar carta, domiciliarios, WhatsApp y reportes a APIs reales;
- calcular reportes solo desde pedidos persistidos y definir qué estado cuenta como venta;
- no presentar importes como dinero cobrado mientras no exista integración de pagos;
- modelar sucursales, inventario, promociones avanzadas y roles finos únicamente cuando las reglas comerciales estén acordadas.

### 15. Mantener documentación y código alineados

Actualizar `README.md`, que todavía conserva el texto genérico de Angular CLI, con:

- objetivo y alcance del proyecto;
- requisitos y comandos de desarrollo/pruebas;
- variables de entorno sin secretos;
- arquitectura, rutas y enlace a decisiones técnicas;
- procedimiento de despliegue y rollback.

También conviene convertir las decisiones críticas en ADRs breves: modo de pedido, estrategia SSR, autenticación, slugs, almacenamiento de imágenes y aislamiento multi-tenant. Hay que unificar la terminología entre documentos: para imágenes, la base debe guardar una object key y metadatos, aunque la API pública devuelva una URL CDN temporal o versionada.

## Secuencia de implementación sugerida

1. Cerrar decisiones: backend, identidad, modo de pedido, política de slug y publicación.
2. Crear migraciones PostgreSQL con FKs compuestas, índices y pruebas de aislamiento.
3. Implementar identidad/membresías y la API pública de carta con estados claros.
4. Incorporar SSR híbrido y metadatos por restaurante; verificar vistas previas reales.
5. Añadir subida segura de imágenes, CDN, caché e invalidación al publicar.
6. Conectar el panel a endpoints autorizados y separar borrador/publicado.
7. Si habrá trazabilidad, crear pedidos idempotentes antes de abrir WhatsApp y conectar el POS.
8. Implementar integración de Meta y webhooks solo después de asegurar credenciales, firmas, deduplicación y observabilidad.
9. Automatizar CI, E2E, AXE, seguridad multi-tenant, backups y alertas antes del lanzamiento.

## Definición mínima de “listo para piloto”

- cada slug válido muestra en HTML inicial la carta y metadatos correctos;
- slugs inexistentes o suspendidos no redirigen a otro restaurante;
- ningún endpoint administrativo confía en el tenant enviado por el cliente;
- las pruebas demuestran aislamiento entre al menos dos restaurantes;
- las imágenes pasan por almacenamiento y validación controlados;
- el negocio ha aceptado explícitamente si existe o no registro del pedido;
- si se registra, precios y tarifa se recalculan en servidor y los reintentos son idempotentes;
- existen logs, alertas, backups probados y política de datos personales;
- los flujos críticos pasan pruebas móviles, E2E y accesibilidad;
- no quedan credenciales, números de demostración ni métricas sintéticas presentadas como reales.
