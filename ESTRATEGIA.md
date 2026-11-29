# Estrategia de la plataforma de pedidos

## Objetivo

Construir una plataforma multi-restaurante para que cada negocio publique su carta y reciba pedidos. El cliente abre un enlace compartido por WhatsApp, ve la carta del restaurante correspondiente y prepara su pedido. El restaurante administra su información desde un panel privado.

La plataforma debe permitir incorporar restaurantes sin crear ni desplegar una página diferente para cada uno.

## Decisión de arquitectura

Se mantendrán **dos experiencias separadas dentro de una sola aplicación Angular**:

1. **Página pública de pedidos**, enfocada en móvil, rápida y sin autenticación para consultar la carta.
2. **Panel privado del restaurante**, con autenticación, para administrar la carta y la configuración del negocio.

La separación será por rutas y funcionalidades, no por componentes mezclados en una sola pantalla. Ambas áreas pueden compartir contratos de datos, clientes HTTP y utilidades comunes. Las rutas del panel y sus funcionalidades se cargarán de forma diferida.

Se considerarán dos aplicaciones desplegadas por separado más adelante solo si aparecen necesidades concretas de aislamiento, equipos independientes, ciclos de despliegue distintos o requisitos de seguridad/operación que lo justifiquen.

## Experiencia del cliente

### Identificar el restaurante

El enlace compartido debe identificar explícitamente el restaurante, por ejemplo:

```text
https://dominio.com/r/sabor-verde
```

La ruta `/r/:slug` recibe un slug público y la aplicación solicita al backend la configuración publicada de ese restaurante. La página web no puede deducir de forma fiable qué conversación de WhatsApp la abrió: el identificador debe venir en el enlace.

El slug sirve para localizar contenido público; **no es una credencial ni concede permisos administrativos**. El backend debe responder de forma controlada si el restaurante no existe, está pausado o no tiene una carta publicada.

### Flujo del pedido

1. El cliente abre el enlace y la aplicación carga los datos públicos del restaurante.
2. Explora categorías y productos, modifica cantidades y selecciona la zona de domicilio.
3. La página muestra subtotal, costo de entrega, promociones aplicables y total estimado.
4. Al continuar, se abre WhatsApp con el número del restaurante y un mensaje con el detalle del pedido.
5. El restaurante confirma disponibilidad, dirección, costo final y condiciones con el cliente.

En una primera versión se puede conservar el flujo de WhatsApp. Los valores calculados en el navegador son solo una presentación: si se necesita garantizar precio, inventario, promociones o registro del pedido, el backend debe validarlos antes de confirmar y generar el resumen que se comparte.

## Experiencia del restaurante

El panel privado permitirá, por etapas:

- Crear y editar el nombre, logo, datos de contacto y estado del restaurante.
- Crear, reordenar, publicar, ocultar y eliminar categorías.
- Crear y editar productos con descripción, precio, disponibilidad, categoría e imagen.
- Configurar zonas de domicilio y tarifas.
- Configurar promociones y reglas de pedido cuando el modelo comercial esté definido.
- Previsualizar la carta pública antes de publicarla.

Los cambios no deben alterar la carta pública hasta que el restaurante los publique. Conviene distinguir borradores de contenido publicado desde el momento en que exista una necesidad real de revisión previa.

## Rutas

```text
/r/:slug                 Carta y flujo público de pedido
/admin/login             Acceso al panel de demostración
/admin/menu              Gestión de categorías y productos
/admin/pos               Bandeja POS de domicilios
/admin/settings          Datos del restaurante (base para crecer)
/admin/whatsapp/connection  Vinculación del número y modo de integración
/admin/whatsapp/messages    Mensajes automáticos y avisos
/admin/reports              Ventas, pedidos y productos por periodo
```

Las páginas se cargan de forma diferida. Las rutas de administración cuelgan de un layout con barra lateral; los guards de entrada y de rutas hijas redirigen al login si no hay una sesión demo activa. El `slug` público se comprueba contra el catálogo local de Sabor Verde y los enlaces desconocidos muestran un estado de restaurante no disponible; todavía no consulta un backend.

## Modelo de datos conceptual

La recomendación actual es PostgreSQL administrado en AWS (Amazon RDS para iniciar; evaluar Aurora PostgreSQL según carga y disponibilidad). El backend y los servicios de AWS todavía no están elegidos ni implementados. El esquema detallado está en [diseño de base de datos](dise%C3%B1o%20de%20base%20de%20datos.md). Como mínimo, el modelo debería expresar estas entidades y relaciones:

- **Restaurant**: identificador, slug único, nombre, logo, contacto de WhatsApp, configuración pública y estado de publicación.
- **Category**: restaurante propietario, nombre, orden y estado.
- **Product**: restaurante propietario, categoría, nombre, descripción, precio, URL de imagen, disponibilidad y orden.
- **DeliveryZone**: restaurante propietario, nombre, descripción/cobertura y tarifa.
- **WhatsAppConnection**: conexión autorizada de cada WABA/número, estado y referencia segura a credenciales en backend.
- **WhatsAppAutomationSettings**: bienvenida, respuesta fuera de horario, horarios y avisos de pedidos por restaurante.
- **WhatsAppConversation / WhatsAppMessage**: conversaciones y mensajes entrantes/salientes para la futura bandeja compartida.
- **User**: identidad de quien administra la plataforma o un restaurante.
- **RestaurantMembership**: relación entre usuario y restaurante, con su rol/permisos.

Las promociones, horarios, pedidos persistidos, auditoría y sucursales pueden añadirse cuando se definan sus reglas de negocio. Toda entidad administrable debe quedar asociada inequívocamente a un restaurante.

Para las imágenes, se recomienda almacenamiento de objetos o un servicio multimedia/CDN; la base de datos conserva URL y metadatos, no archivos binarios grandes.

## Multi-tenancy y seguridad

- Empezar con una base de datos compartida y un identificador `restaurantId` en las entidades del negocio. Crear una base de datos por restaurante sería complejidad innecesaria para el inicio, salvo que exista un requisito contractual o regulatorio.
- El backend debe derivar los restaurantes permitidos a partir de la sesión y las membresías del usuario autenticado.
- Nunca confiar en un `restaurantId` enviado por el navegador para decidir permisos. Validar autorización y pertenencia en cada operación de lectura privada y, especialmente, en cada escritura.
- Un guard de Angular mejora la navegación, pero **no sustituye la autorización del servidor**.
- Validar en servidor precios, disponibilidad, promociones, tarifas, formato/tamaño de imágenes y los datos recibidos antes de guardar o procesar pedidos.
- Exponer sin autenticación únicamente la información necesaria para la carta publicada: no filtrar datos administrativos ni información de otros restaurantes.
- Usar roles/membresías si más adelante un negocio necesita varios usuarios con permisos distintos.

## Contratos entre frontend y backend

El frontend debería depender de modelos tipados y servicios por responsabilidad, en vez de que las plantillas conozcan cómo se guarda la información. Una primera operación pública podría ser conceptualmente:

```text
GET /api/public/restaurants/{slug}/menu
```

Su respuesta incluiría la configuración pública, categorías ordenadas, productos disponibles, zonas y promociones publicadas. Las operaciones del panel irían bajo rutas autenticadas y el servidor determinaría el ámbito del restaurante desde la identidad del usuario.

Los contratos y endpoints definitivos se diseñarán al elegir backend y base de datos. Evitar acoplar componentes a nombres de campos o reglas que todavía no estén acordados.

## Organización del frontend

```text
src/app/
  app.*                   Componente raíz mínimo con RouterOutlet
  core/                   Modelo y store compartido del catálogo
  features/
    admin/
      auth/                Login demo, sesión en memoria y guards
      layout/              Sidebar, área de trabajo y cierre de sesión
      pos/                 Bandeja inicial de domicilios
      couriers/            Configuración de domiciliarios
      settings/            Datos del restaurante (espacio inicial)
      whatsapp/            Conexión Meta y automatizaciones en componentes separados
      reports/              Indicadores y filtros por fecha
    public-order/          Página pública de pedidos y su estado de interfaz
    restaurant-admin/      Editor de categorías y productos (MenuManagementPage)
  app.routes.ts            Rutas lazy-loaded de cliente y administrador
```

El componente raíz `App` solo contiene el `RouterOutlet`; no representa una página de negocio. La página pública, el layout, el login, la gestión de carta y el POS son componentes independientes dentro de sus features. El store compartido permite que el editor modifique en memoria el mismo catálogo que consume la página pública. Mantener esta frontera al agregar autenticación y persistencia.

La configuración de WhatsApp se divide deliberadamente en dos pantallas: vinculación del número/modo de onboarding en `/admin/whatsapp/connection`, y contenido de bienvenida, horarios y avisos en `/admin/whatsapp/messages`. La página `/admin/reports` presenta filtros de fecha y métricas; hoy sus datos son ejemplos locales.

Para el estado de interfaz local (filtros, cantidades y paneles) usar signals y valores derivados calculados. El servidor será la fuente de verdad para restaurantes, cartas publicadas, precios y permisos. No guardar en el navegador datos privados ni considerar el carrito local como una confirmación de compra.

## Imágenes, rendimiento y accesibilidad

- Usar `NgOptimizedImage` para imágenes estáticas o URL de productos con dimensiones conocidas.
- Al cargar una imagen, ofrecer texto alternativo útil; manejar errores o imágenes faltantes sin romper la carta.
- Optimizar y limitar tamaño/formato de las imágenes en la carga del panel; servirlas desde almacenamiento/CDN.
- Mantener la experiencia pública móvil, con estados de carga, error, carta vacía y restaurante no disponible.
- Seguir WCAG AA, probar teclado, foco visible, etiquetas de controles, contraste, lectores de pantalla y diseño adaptable.
- Ejecutar AXE en los flujos públicos y administrativos cuando el entorno de pruebas esté preparado. La implementación actual aún no cuenta con una auditoría AXE automatizada.

## Plan por etapas

### Etapa 1: prototipo público

- Implementada la carta pública, filtros, carrito, zonas y generación del mensaje de WhatsApp.
- Los datos de ejemplo están en `RestaurantCatalogStore`, separados del componente de la página pública.
- El slug, teléfono, menú y demás valores todavía son de demostración.

### Etapa 2: backend y carta pública dinámica

- Pendiente.
- Confirmar PostgreSQL en Amazon RDS como base principal y elegir backend, autenticación y almacenamiento de imágenes.
- Definir y probar el modelo multi-restaurante y el contrato de carta pública.
- Resolver `/r/:slug`, estados de publicación, errores y restaurantes inexistentes.
- Sustituir los datos de muestra por consultas a la API.

### Etapa 3: panel de administración

- Implementados el layout con sidebar, enlaces Carta/POS/Restaurante, login de demostración y logout.
- El editor de categorías y productos comparte el store en memoria con la carta pública.
- El guard protege las rutas solo dentro del cliente; la sesión acepta credenciales de demostración y se pierde al recargar.
- Añadidas pantallas separadas `/admin/whatsapp/connection` y `/admin/whatsapp/messages`.
- La pantalla de conexión permite elegir Cloud API o coexistencia con WhatsApp Business App; Meta determina elegibilidad y confirma el modo durante Embedded Signup.
- La coexistencia es para números elegibles que ya usan WhatsApp Business App; no se garantiza para todos. Requiere preparación de Tech Provider/Solution Partner, webhooks adicionales y consentimiento opcional del restaurante para compartir historial. Grupos y ciertas funciones de la app no se sincronizan; dispositivos vinculados pueden requerir reconexión.
- La configuración de bienvenida, fuera de horario, horarios y avisos vive en la pantalla de mensajes, separada de la integración.
- Añadida `/admin/reports` con calendario/rango, ventas, pedidos, ticket promedio, entregas y productos destacados; sus métricas son demostrativas y se conectarán a pedidos persistidos más adelante.
- El número permanece desconectado: el botón explica los requisitos; no simula que Meta autorizó la cuenta.
- Pendiente crear la Meta App como Tech Provider, completar App Review y conectar Embedded Signup v4, intercambio del código y webhooks en backend.
- Las respuestas y notificaciones configuradas son preferencias solamente; todavía no se envían mensajes desde la plataforma.
- Pendiente conectar el login con un proveedor de identidad y autorizar cada operación desde el backend.
- Pendiente implementar la subida de imágenes y guardar perfil, categorías, productos y zonas en una API.
- Validar permisos en el servidor y verificar que un restaurante no pueda consultar ni modificar datos de otro.
- Añadir previsualización y publicación de la carta.

### Etapa 4: operación de pedidos

- Mantener WhatsApp como canal de confirmación inicial.
- Configurar el onboarding oficial para que cada restaurante autorice sus propios activos; no pedir contraseñas, códigos ni tokens en la interfaz.
- Persistir en servidor las preferencias, plantillas aprobadas, consentimiento y estado de conexión; custodiar tokens en Secrets Manager y guardar solo su referencia.
- Configurar webhooks centrales con verificación de firma, deduplicación e idempotencia para mensajes y estados.
- El POS presenta tres estados operativos iniciales: Nuevos, En preparación y En camino. Se pueden añadir estados adicionales; Entregados queda oculto inicialmente y se muestra mediante un filtro.
- Las tarjetas se pueden mover entre estados con Angular CDK o con un selector accesible por teclado. Aceptar un pedido nuevo exige seleccionar un domiciliario activo y asignarlo. `DeliveryBoardStore` conserva cambios al navegar entre secciones de la misma sesión, hasta recargar.
- Las tarjetas actuales son ejemplos etiquetados y los estados/asignaciones viven solo en memoria; el POS aún no recibe ni guarda pedidos reales.
- Cuando sea necesario, validar y persistir el pedido en servidor antes de abrir WhatsApp.
- Incorporar estados de pedido, notificaciones, pagos u otros canales solo cuando el negocio los requiera.

### Etapa 5: crecimiento

- Medir rendimiento, errores y uso real.
- Añadir personalización de marca, dominios propios, sucursales o roles avanzados cuando exista demanda.
- Evaluar despliegues separados únicamente si la operación lo justifica.

## Decisiones que quedan abiertas

Antes de implementar backend y panel, acordar:

- Tecnología de backend, proveedor de autenticación y confirmación de la recomendación PostgreSQL/Amazon RDS.
- Si el pedido solo se envía por WhatsApp o también se registra antes en la plataforma.
- Quién confirma precios, inventario, domicilio y promociones.
- Reglas de usuarios y roles por restaurante.
- Límites, formatos y proveedor para imágenes.
- Si cada restaurante tendrá solo un punto de venta o varias sucursales.
- Requisitos de privacidad, retención de datos y términos comerciales.

## Estado actual del repositorio

La aplicación actual contiene una página pública con menú, filtros, cantidades, resumen, zonas de domicilio y generación de un mensaje para WhatsApp. El área administrativa ofrece login demo, sidebar, logout, editor de carta, gestión de domiciliarios y el POS. El POS usa tres estados iniciales, admite estados adicionales, oculta Entregados hasta pedir ese filtro, permite arrastrar tarjetas y requiere asignar un domiciliario al aceptar. Los pedidos son ejemplos; estados/asignaciones y cambios del editor se conservan solo en memoria y se pierden al recargar.

Los componentes se llaman `App` (shell raíz), `PublicOrderPageComponent`, `AdminLoginPageComponent`, `AdminLayoutComponent`, `MenuManagementPage`, `DeliveryPosPageComponent`, `CourierManagementPageComponent`, `RestaurantSettingsPageComponent`, `WhatsAppConnectionPageComponent`, `WhatsAppMessagingSettingsPageComponent` y `ReportsPageComponent`. La vista pública y sus estilos están en `src/app/features/public-order/`; `src/app/app.html` solo contiene el outlet de rutas. Los datos de ejemplo se comparten mediante `src/app/core/restaurant-catalog.store.ts`, mientras que los directorios locales de domiciliarios y preferencias de WhatsApp se mantienen en sus features. Las opciones Cloud API/coexistencia y Embedded Signup son solo una elección visual: no existe Meta App, backend, intercambio de credenciales ni webhook. Los reportes también usan datos sintéticos. Tampoco hay base de datos ni subida real de imágenes, y los guards de Angular no proporcionan seguridad de servidor: el panel no debe desplegarse como sistema real hasta conectar identidad y autorización del lado servidor. El número de WhatsApp y el contenido de muestra también deben reemplazarse antes de usar la página con clientes reales.
