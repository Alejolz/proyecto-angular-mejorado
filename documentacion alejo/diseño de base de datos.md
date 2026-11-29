# Diseño de base de datos

## Decisión recomendada

Para esta plataforma recomiendo **PostgreSQL como base de datos principal en AWS**. El producto ya tiene relaciones claras entre restaurantes, usuarios, categorías, platos, zonas, domiciliarios, pedidos y estados. El panel también necesita búsquedas y filtros que probablemente evolucionen: pedidos por estado y fecha, pedidos por domiciliario, productos de una categoría y domiciliarios que cubren una zona.

Ese modelo encaja de forma natural con tablas relacionales, claves foráneas, transacciones e índices SQL. Permite cambiar consultas y añadir informes sin diseñar de antemano un índice especializado para cada nueva pantalla.

**No recomiendo iniciar con DynamoDB como base principal.** DynamoDB es excelente para cargas masivas y patrones de acceso muy definidos, pero AWS recomienda identificar primero todas las consultas y diseñar el modelo alrededor de ellas. En esta plataforma todavía estamos definiendo la operación y las pantallas administrativas; es probable que aparezcan nuevas búsquedas y relaciones. DynamoDB soporta transacciones, por lo que no es correcto decir que no puede manejar pedidos atómicos, pero hay que diseñar agregados e índices específicamente para cada acceso y mantener la integridad relacional principalmente en la aplicación.

Tampoco empezaría usando ambas bases. Una arquitectura SQL + DynamoDB desde el primer día duplicaría datos y sumaría sincronización, monitoreo y costos operativos sin una necesidad demostrada.

## AWS propuesto

1. **Amazon RDS for PostgreSQL** como inicio. En desarrollo/pruebas puede usarse una instancia pequeña single-AZ. Para producción, elegir Multi-AZ según el objetivo de disponibilidad y el presupuesto.
2. **Amazon Aurora PostgreSQL-Compatible** como alternativa si se confirma una carga muy variable, mayores necesidades de disponibilidad o crecimiento que justifique sus características. Aurora Serverless v2 puede ser útil para cargas impredecibles, pero no debe asumirse automáticamente que será la opción más económica: hay que comparar capacidad mínima/máxima y precios en la región elegida.
3. **API privada entre Angular y la base de datos.** El navegador nunca se conecta directamente a PostgreSQL. Una API con API Gateway + Lambda es una posibilidad; un servicio en contenedores también puede encajar. La elección depende del backend que definamos.
4. **RDS Proxy**, opcional si usamos Lambda u otra arquitectura que abra muchas conexiones concurrentes. Ayuda a agrupar y reutilizar conexiones; añade servicio y costo, así que debe incorporarse cuando el patrón de conexiones lo requiera.
5. **Amazon Cognito** como candidato para autenticar administradores. La pertenencia y el rol de cada usuario en cada restaurante se guardan en PostgreSQL; un usuario puede pertenecer a varios restaurantes.
6. **Amazon S3** para fotos y logos. PostgreSQL guarda la clave del objeto y metadatos; no se guardan los archivos binarios en las filas. Se pueden entregar mediante CloudFront o URL firmadas.
7. **AWS Secrets Manager** para tokens de Meta. PostgreSQL guarda solo el ARN/referencia del secreto; nunca se exponen credenciales al navegador ni se persisten tokens en texto plano.
8. **CloudWatch y copias de seguridad con recuperación a un punto en el tiempo** para observabilidad y recuperación.

Mantener la base de datos en subredes privadas y permitir conexiones solo desde el backend. No abrir el puerto PostgreSQL a Internet.

## Alcance y supuestos

El esquema inicial supone que cada restaurante opera como una unidad de entrega. Si un restaurante necesita varias sucursales con diferentes cartas, zonas, horarios o equipos, añadiremos una entidad `restaurant_locations` y relacionaremos con ella los datos operativos. No conviene fingir soporte para sucursales en el frontend o en la base antes de acordar sus reglas.

Se diseña para:

- Carta pública por slug del restaurante.
- Categorías y platos editables, ordenables y publicables.
- Precio e imágenes por plato.
- Zonas y tarifas de domicilio.
- Domiciliarios activos, medio de transporte y zonas que cubren.
- Estados de pedido iniciales y estados personalizados por restaurante.
- Historial de cambios y asignaciones.
- Promociones sencillas como regalo por producto o por subtotal.
- Conexión multi-tenant a WhatsApp Business Platform, automatizaciones, conversaciones y mensajes.
- Usuarios con permisos distintos por restaurante.

El dinero se almacena como `NUMERIC`, no como `float`. Se guarda también el código de moneda ISO-4217, por ejemplo `COP`. Aunque los precios actuales sean pesos enteros, este enfoque evita errores de punto flotante y permite otros mercados.

## Diagrama de relaciones

```mermaid
erDiagram
    RESTAURANTS ||--o{ RESTAURANT_MEMBERSHIPS : has
    USERS ||--o{ RESTAURANT_MEMBERSHIPS : joins
    RESTAURANTS ||--o{ MENU_CATEGORIES : owns
    MENU_CATEGORIES ||--o{ MENU_ITEMS : contains
    RESTAURANTS ||--o{ MENU_ITEMS : owns
    RESTAURANTS ||--o{ DELIVERY_ZONES : configures
    RESTAURANTS ||--o{ COURIERS : employs
    RESTAURANTS ||--o{ WHATSAPP_CONNECTIONS : connects
    RESTAURANTS ||--o| WHATSAPP_AUTOMATION_SETTINGS : configures
    RESTAURANTS ||--o{ WHATSAPP_MESSAGE_TEMPLATES : approves
    RESTAURANTS ||--o{ CUSTOMERS : serves
    CUSTOMERS ||--o{ WHATSAPP_CONSENTS : grants
    RESTAURANTS ||--o{ WHATSAPP_CONVERSATIONS : owns
    WHATSAPP_CONNECTIONS ||--o{ WHATSAPP_CONVERSATIONS : receives
    CUSTOMERS ||--o{ WHATSAPP_CONVERSATIONS : starts
    WHATSAPP_CONVERSATIONS ||--o{ WHATSAPP_MESSAGES : contains
    WHATSAPP_MESSAGE_TEMPLATES o|--o{ WHATSAPP_MESSAGES : sends
    WHATSAPP_CONNECTIONS o|--o{ WHATSAPP_WEBHOOK_EVENTS : reports
    COURIERS ||--o{ COURIER_DELIVERY_ZONES : serves
    DELIVERY_ZONES ||--o{ COURIER_DELIVERY_ZONES : covered_by
    RESTAURANTS ||--o{ ORDER_STATUSES : defines
    ORDER_STATUSES ||--o{ ORDER_STATUS_TRANSITIONS : source
    ORDER_STATUSES ||--o{ ORDER_STATUS_TRANSITIONS : destination
    RESTAURANTS ||--o{ ORDERS : receives
    ORDER_STATUSES ||--o{ ORDERS : current_status
    COURIERS o|--o{ ORDERS : assigned_to
    DELIVERY_ZONES o|--o{ ORDERS : delivered_to
    ORDERS ||--|{ ORDER_ITEMS : contains
    MENU_ITEMS o|--o{ ORDER_ITEMS : snapshot_source
    ORDERS ||--o{ ORDER_STATUS_EVENTS : history
    ORDER_STATUSES ||--o{ ORDER_STATUS_EVENTS : event_status
    USERS o|--o{ ORDER_STATUS_EVENTS : changes
    RESTAURANTS ||--o{ PROMOTIONS : defines
    PROMOTIONS o|--o{ MENU_ITEMS : trigger_or_reward
    ORDERS ||--o{ ORDER_PROMOTIONS : applies
    PROMOTIONS o|--o{ ORDER_PROMOTIONS : awarded
```

`restaurant_id` debe aparecer en las tablas de negocio. Las referencias compuestas recomendadas hacen que una fila no pueda enlazar accidentalmente un producto, estado, domiciliario o zona perteneciente a otro restaurante.

## Tablas del MVP

Los nombres y tipos siguientes son una propuesta PostgreSQL. No son todavía una migración ejecutable: al elegir backend se definirán convenciones finales, límites y migraciones versionadas.

### `restaurants`

Una fila por restaurante.

- `id UUID PRIMARY KEY`
- `slug TEXT NOT NULL`: identificador de la URL pública; unicidad sin distinguir mayúsculas, por índice sobre `lower(slug)`.
- `name TEXT NOT NULL`
- `tagline TEXT NULL`
- `logo_object_key TEXT NULL`: clave de imagen en S3.
- `whatsapp_e164 TEXT NOT NULL`: teléfono internacional normalizado, sin formato visual.
- `currency_code CHAR(3) NOT NULL DEFAULT 'COP'`
- `timezone TEXT NOT NULL DEFAULT 'America/Bogota'`
- `publication_status TEXT NOT NULL`: `draft`, `published` o `suspended`.
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`

Restricciones recomendadas: `UNIQUE (lower(slug))` mediante índice único; validar formato de slug y teléfono en backend.

### `users`

Perfil mínimo de una identidad autenticada. La contraseña no se almacena aquí si se usa Cognito.

- `id UUID PRIMARY KEY`
- `auth_subject TEXT NOT NULL UNIQUE`: identificador estable del usuario en el proveedor de identidad.
- `email TEXT NOT NULL`
- `display_name TEXT NULL`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`

### `restaurant_memberships`

Relación muchos-a-muchos entre usuarios y restaurantes.

- `restaurant_id UUID NOT NULL`
- `user_id UUID NOT NULL REFERENCES users(id)`
- `role TEXT NOT NULL`: inicialmente `owner`, `admin` o `staff`.
- `created_at TIMESTAMPTZ NOT NULL`
- Clave primaria compuesta `(restaurant_id, user_id)`.
- `restaurant_id REFERENCES restaurants(id)`.

## WhatsApp y mensajería

La conexión de WhatsApp y las preferencias de mensajes son datos distintos: un restaurante puede editar sus mensajes antes de completar el onboarding, pero el canal debe permanecer desconectado hasta que el backend termine el flujo oficial de Meta.

### `whatsapp_connections`

Una fila por número de WhatsApp conectado. Un WABA puede tener más de un número; no asumir relación uno-a-uno.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `waba_id TEXT NOT NULL`: identificador de WhatsApp Business Account asignado por Meta.
- `phone_number_id TEXT NOT NULL UNIQUE`: identificador del número en Cloud API; se usa para resolver el tenant en los webhooks.
- `onboarding_mode TEXT NOT NULL`: `cloud_api` o `coexistence`; guardar el modo confirmado por el resultado del onboarding, no confiar solo en la selección del navegador.
- `display_phone_number TEXT NOT NULL`: número visible normalizado.
- `connection_status TEXT NOT NULL`: `pending`, `connected`, `disconnected`, `action_required` o `error`.
- `credential_secret_arn TEXT NULL`: referencia a AWS Secrets Manager; no guardar el token directamente.
- `token_expires_at TIMESTAMPTZ NULL`: solo si aplica al tipo de credencial emitida.
- `is_on_biz_app BOOLEAN NOT NULL DEFAULT FALSE`: estado reconciliado desde Meta cuando aplique.
- `history_sync_status TEXT NULL`: `not_requested`, `pending`, `syncing`, `completed`, `declined` o `failed` para coexistencia.
- `connected_at TIMESTAMPTZ NULL`, `disconnected_at TIMESTAMPTZ NULL`
- `is_primary BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)`.
- `UNIQUE (restaurant_id, waba_id, phone_number_id)`.
- Índice `(restaurant_id, connection_status)`.
- Índice único parcial para una sola conexión principal por restaurante: `(restaurant_id) WHERE is_primary`.

El `phone_number_id` debe mapearse al `restaurant_id` en el backend, pero el valor recibido en un webhook no basta para confiar en el evento: también hay que validar la autenticidad del callback de Meta, el tipo de evento y la suscripción correspondiente.

El token intercambiado durante Embedded Signup se procesa exclusivamente en servidor. Mantener el secreto en Secrets Manager, aplicar acceso de mínimo privilegio, rotación/revocación cuando proceda y no escribirlo en logs, analítica, errores, frontend ni base de datos.

Para coexistencia, registrar y respetar la decisión del restaurante de compartir o no su historial. Si elige compartirlo, Meta documenta un plazo de 24 horas desde el onboarding para iniciar la sincronización. Los webhooks de historial pueden llegar en fases/chunks y no incluyen grupos; no asumir orden ni sincronización completa hasta recibir el estado correspondiente.

### `whatsapp_automation_settings`

Preferencias por restaurante, separadas de los secretos y del estado de conexión.

- `restaurant_id UUID PRIMARY KEY REFERENCES restaurants(id)`
- `welcome_enabled BOOLEAN NOT NULL DEFAULT TRUE`
- `welcome_message TEXT NOT NULL`
- `include_menu_link BOOLEAN NOT NULL DEFAULT TRUE`
- `after_hours_enabled BOOLEAN NOT NULL DEFAULT FALSE`
- `after_hours_message TEXT NOT NULL`
- `opening_time TIME NULL`, `closing_time TIME NULL`, `timezone TEXT NOT NULL`
- `order_received_enabled BOOLEAN NOT NULL DEFAULT TRUE`
- `order_accepted_enabled BOOLEAN NOT NULL DEFAULT TRUE`
- `courier_assigned_enabled BOOLEAN NOT NULL DEFAULT TRUE`
- `order_delivered_enabled BOOLEAN NOT NULL DEFAULT FALSE`
- `updated_at TIMESTAMPTZ NOT NULL`

Los placeholders como `{restaurantName}` y `{menuUrl}` se validan y renderizan en backend con datos del restaurante; nunca se aceptan URLs arbitrarias como sustituto del enlace canónico.

Los ajustes de mensajes no eliminan las reglas de Meta: una respuesta libre puede enviarse dentro de la ventana de atención iniciada por el usuario. Los mensajes iniciados por el negocio fuera de esa ventana requieren la plantilla aprobada aplicable, además del consentimiento exigido por política y normativa local.

### `whatsapp_message_templates`

Plantillas de Meta registradas para enviar mensajes compatibles fuera de la ventana de atención.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `meta_template_id TEXT NULL`
- `name TEXT NOT NULL`, `language_code TEXT NOT NULL`
- `category TEXT NOT NULL`: `utility`, `marketing` o `authentication`.
- `approval_status TEXT NOT NULL`: `draft`, `pending`, `approved`, `rejected`, `paused` o `disabled`.
- `components JSONB NOT NULL`: definición versionada de componentes/variables aprobadas; evitar guardar datos del cliente aquí.
- `last_status_at TIMESTAMPTZ NULL`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, name, language_code)`.

No enviar plantillas hasta confirmar estado aprobado y categoría/costos actuales. Meta puede cambiar estado, clasificación o precios; reconciliar los eventos de plantilla y revisar precios vigentes.

### `customers`

Contacto identificado dentro del tenant; el mismo número en dos restaurantes representa contactos separados salvo decisión explícita diferente.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `phone_e164 TEXT NOT NULL`
- `display_name TEXT NULL`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)` y `UNIQUE (restaurant_id, phone_e164)`.

El consentimiento debe tener alcance y origen registrables. No asumir que escribir por WhatsApp equivale a aceptar publicidad futura.

### `whatsapp_consents`

Historial de opt-in/opt-out por cliente y propósito.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL`
- `customer_id UUID NOT NULL`
- `purpose TEXT NOT NULL`: por ejemplo `service_updates` o `marketing`.
- `status TEXT NOT NULL`: `opted_in` o `opted_out`.
- `source TEXT NOT NULL`: formulario web, QR, presencial u otro canal documentado.
- `captured_at TIMESTAMPTZ NOT NULL`, `revoked_at TIMESTAMPTZ NULL`
- `evidence JSONB NULL`: metadatos mínimos para auditoría, sin guardar contenido sensible innecesario.
- FK compuesta `(restaurant_id, customer_id)` a `customers(restaurant_id, id)`.
- Índice `(restaurant_id, customer_id, purpose, captured_at DESC)`.

### `whatsapp_conversations`

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL`
- `whatsapp_connection_id UUID NOT NULL`
- `customer_id UUID NOT NULL`
- `wa_conversation_id TEXT NULL`: identificador externo si Meta lo proporciona para el recurso correspondiente.
- `status TEXT NOT NULL`: `open`, `pending`, `closed` o `archived`.
- `last_customer_message_at TIMESTAMPTZ NULL`: referencia para calcular la ventana de servicio, validada por backend.
- `last_message_at TIMESTAMPTZ NULL`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- FK compuestas a `whatsapp_connections` y `customers` dentro del mismo `restaurant_id`.
- Índices `(restaurant_id, status, last_message_at DESC)` y `(restaurant_id, customer_id, last_message_at DESC)`.

### `whatsapp_messages`

Registro de mensajes entrantes y salientes para la bandeja.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL`
- `conversation_id UUID NOT NULL`
- `direction TEXT NOT NULL`: `inbound` o `outbound`.
- `message_type TEXT NOT NULL`: `text`, `image`, `audio`, `document`, `template`, etc.
- `content JSONB NOT NULL`: payload normalizado mínimo; separar metadatos de medios y almacenarlos en S3 cuando se decida conservar archivos.
- `meta_message_id TEXT NULL UNIQUE`: ID del mensaje de Meta para deduplicación de callbacks.
- `template_id UUID NULL`
- `delivery_status TEXT NOT NULL`: `received`, `queued`, `sent`, `delivered`, `read`, `failed`.
- `failure_code TEXT NULL`
- `created_at TIMESTAMPTZ NOT NULL`, `sent_at TIMESTAMPTZ NULL`, `delivered_at TIMESTAMPTZ NULL`, `read_at TIMESTAMPTZ NULL`
- FK compuestas a conversación y plantilla del mismo restaurante.
- Índice `(restaurant_id, conversation_id, created_at)`.
- Índice parcial/único en `meta_message_id` cuando no sea nulo.

Aplicar una política explícita de retención y eliminación a los cuerpos de mensajes y medios. No guardar todos los payloads crudos de Meta indefinidamente.

### `whatsapp_webhook_events`

Inbox de eventos externos para procesarlos en forma idempotente.

- `id UUID PRIMARY KEY`
- `provider_event_key TEXT NOT NULL UNIQUE`: clave de deduplicación construida desde IDs/eventos externos.
- `phone_number_id TEXT NULL`
- `restaurant_id UUID NULL`: resuelto después de validar la conexión.
- `event_type TEXT NOT NULL`
- `payload JSONB NOT NULL`: payload mínimo; restringir accesos y retención.
- `processing_status TEXT NOT NULL`: `received`, `processing`, `processed`, `retry` o `dead_letter`.
- `attempt_count INTEGER NOT NULL DEFAULT 0`
- `received_at TIMESTAMPTZ NOT NULL`, `processed_at TIMESTAMPTZ NULL`
- Índice `(processing_status, received_at)` para worker de eventos pendientes.

Responder pronto al webhook y procesar con cola/worker; Meta puede reintentar callbacks, por lo que cada efecto debe ser idempotente. Verificar firma y desafío de configuración según el tipo de callback antes de aceptar eventos.

La autorización debe derivar el restaurante permitido de esta tabla, no aceptar un `restaurant_id` del navegador como prueba de permiso.

### `menu_categories`

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `name TEXT NOT NULL`
- `position INTEGER NOT NULL DEFAULT 0`
- `is_published BOOLEAN NOT NULL DEFAULT FALSE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)` para referencias compuestas.
- Evitar categorías duplicadas en un restaurante, según regla de negocio: `UNIQUE (restaurant_id, lower(name))`.

### `menu_items`

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `category_id UUID NOT NULL`
- `name TEXT NOT NULL`
- `description TEXT NULL`
- `price NUMERIC(12,2) NOT NULL CHECK (price >= 0)`
- `currency_code CHAR(3) NOT NULL`
- `image_object_key TEXT NULL`
- `image_alt TEXT NULL`
- `badge TEXT NULL`
- `is_available BOOLEAN NOT NULL DEFAULT TRUE`
- `is_published BOOLEAN NOT NULL DEFAULT FALSE`
- `is_gift_only BOOLEAN NOT NULL DEFAULT FALSE`
- `position INTEGER NOT NULL DEFAULT 0`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)`.
- FK `(restaurant_id, category_id)` hacia `menu_categories(restaurant_id, id)`.

La carta pública devuelve solo productos publicados, disponibles y de categorías publicadas. Para conservar pedidos históricos, archivar productos en vez de borrarlos físicamente si ya aparecen en pedidos.

### `delivery_zones`

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `name TEXT NOT NULL`
- `coverage_description TEXT NOT NULL`: por ejemplo, “de 2 a 5 km”.
- `delivery_fee NUMERIC(12,2) NOT NULL CHECK (delivery_fee >= 0)`
- `currency_code CHAR(3) NOT NULL`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `position INTEGER NOT NULL DEFAULT 0`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)`.

Si el precio depende de polígonos, códigos postales o distancia calculada, eso requiere una definición posterior de cobertura geográfica.

### `couriers`

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `name TEXT NOT NULL`
- `phone_e164 TEXT NOT NULL`
- `transport TEXT NOT NULL`: inicialmente `motorcycle`, `bicycle` o `car`.
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)`.
- Índice sugerido `(restaurant_id, is_active, name)`.

Los perfiles se desactivan; no se eliminan si están referenciados en pedidos históricos.

### `courier_delivery_zones`

Permite que un domiciliario cubra varias zonas y que una zona tenga varios domiciliarios.

- `restaurant_id UUID NOT NULL`
- `courier_id UUID NOT NULL`
- `delivery_zone_id UUID NOT NULL`
- `created_at TIMESTAMPTZ NOT NULL`
- Clave primaria `(restaurant_id, courier_id, delivery_zone_id)`.
- FKs compuestas a `couriers(restaurant_id, id)` y `delivery_zones(restaurant_id, id)`.

### `restaurant_order_statuses`

Un conjunto de estados por restaurante. Al crear el restaurante se insertan `received`, `preparing`, `on_route` y `delivered`; los tres primeros se muestran en el tablero inicial, `delivered` se oculta por defecto. El restaurante puede añadir estados propios.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `system_code TEXT NULL`: código de los estados predefinidos; `NULL` para estados personalizados.
- `name TEXT NOT NULL`
- `position INTEGER NOT NULL`
- `is_system BOOLEAN NOT NULL DEFAULT FALSE`
- `is_visible_by_default BOOLEAN NOT NULL DEFAULT TRUE`
- `is_terminal BOOLEAN NOT NULL DEFAULT FALSE`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)`.
- Índice único parcial `(restaurant_id, system_code) WHERE system_code IS NOT NULL`.

No borrar estados que ya aparecen en historial. Desactivarlos y conservar su nombre histórico.

### `order_status_transitions`

Reglas de transición válidas y requisitos operativos por restaurante.

- `restaurant_id UUID NOT NULL`
- `from_status_id UUID NOT NULL`
- `to_status_id UUID NOT NULL`
- `requires_courier BOOLEAN NOT NULL DEFAULT FALSE`
- Clave primaria `(restaurant_id, from_status_id, to_status_id)`.
- Ambas referencias son FKs compuestas a `restaurant_order_statuses(restaurant_id, id)`.

Semillas iniciales recomendadas: `received -> preparing` con `requires_courier = TRUE`, `preparing -> on_route` y `on_route -> delivered`. Si se permiten transiciones directas adicionales por drag-and-drop, registrarlas explícitamente; el servidor debe validarlas.

### `orders`

Registro principal de un pedido; una fila por orden.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `order_number BIGINT NOT NULL`: número legible asignado atómicamente dentro del restaurante.
- `source TEXT NOT NULL`: `public_web`, `whatsapp_webhook` o `admin`.
- `status_id UUID NOT NULL`
- `courier_id UUID NULL`
- `delivery_zone_id UUID NULL`
- `customer_name TEXT NOT NULL`
- `customer_phone_e164 TEXT NOT NULL`
- `delivery_address TEXT NOT NULL`
- `delivery_instructions TEXT NULL`
- `currency_code CHAR(3) NOT NULL`
- `subtotal NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0)`
- `delivery_fee NUMERIC(12,2) NOT NULL CHECK (delivery_fee >= 0)`
- `discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (discount_amount >= 0)`
- `total NUMERIC(12,2) NOT NULL CHECK (total >= 0)`
- `idempotency_key TEXT NULL`: evita crear pedidos duplicados cuando el navegador reintenta la solicitud.
- `placed_at TIMESTAMPTZ NOT NULL`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- `UNIQUE (restaurant_id, id)` y `UNIQUE (restaurant_id, order_number)`.
- FK compuesta `(restaurant_id, status_id)` hacia estados.
- FK compuesta `(restaurant_id, courier_id)` hacia domiciliarios.
- FK compuesta `(restaurant_id, delivery_zone_id)` hacia zonas.
- Índice único parcial `(restaurant_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.

Los importes de zona y pedido son snapshots: si el restaurante cambia hoy la tarifa, no debe cambiar el total histórico.

### `order_items`

Líneas del pedido con snapshot de la carta. El snapshot conserva lo que compró el cliente aunque luego editen o archiven el producto.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL`
- `order_id UUID NOT NULL`
- `menu_item_id UUID NULL`: referencia opcional al producto actual.
- `item_name_snapshot TEXT NOT NULL`
- `unit_price_snapshot NUMERIC(12,2) NOT NULL CHECK (unit_price_snapshot >= 0)`
- `quantity INTEGER NOT NULL CHECK (quantity > 0)`
- `line_total NUMERIC(12,2) NOT NULL CHECK (line_total >= 0)`
- `line_type TEXT NOT NULL`: `product` o `gift`.
- Clave compuesta o FK `(restaurant_id, order_id)` hacia `orders(restaurant_id, id)`.
- Si se mantiene la referencia al producto, usar FK compuesta con borrado restringido o `menu_item_id` anulable al archivar.
- Índice `(restaurant_id, order_id)`.

### `order_status_events`

Historial inmutable de cambios de estado y asignaciones.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL`
- `order_id UUID NOT NULL`
- `from_status_id UUID NULL`
- `to_status_id UUID NOT NULL`
- `courier_id UUID NULL`: domiciliario asignado en ese evento, si aplica.
- `changed_by_user_id UUID NULL`: nulo para acciones automáticas o pedidos públicos.
- `note TEXT NULL`
- `created_at TIMESTAMPTZ NOT NULL`
- FK compuesta a pedido, estados, domiciliario y membresía/usuario según corresponda.
- Índice `(restaurant_id, order_id, created_at)`.

### `promotions`

Para las reglas de regalo que ya aparecen en el prototipo. Si las reglas se vuelven complejas, se normalizan en condiciones y recompensas separadas.

- `id UUID PRIMARY KEY`
- `restaurant_id UUID NOT NULL REFERENCES restaurants(id)`
- `name TEXT NOT NULL`
- `trigger_type TEXT NOT NULL`: `item` o `subtotal_threshold`.
- `trigger_menu_item_id UUID NULL`
- `minimum_subtotal NUMERIC(12,2) NULL`
- `reward_menu_item_id UUID NOT NULL`
- `starts_at`, `ends_at TIMESTAMPTZ NULL`
- `is_active BOOLEAN NOT NULL DEFAULT TRUE`
- `created_at`, `updated_at TIMESTAMPTZ NOT NULL`
- FKs compuestas a los productos del mismo restaurante.
- Check para exigir `trigger_menu_item_id` en reglas `item` o `minimum_subtotal` en reglas `subtotal_threshold`.

### `order_promotions`

Snapshot de promociones aplicadas al pedido.

- `restaurant_id UUID NOT NULL`
- `order_id UUID NOT NULL`
- `promotion_id UUID NULL`
- `promotion_name_snapshot TEXT NOT NULL`
- `discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0`
- `reward_menu_item_id UUID NULL`
- Clave primaria `(restaurant_id, order_id, promotion_name_snapshot)` o un UUID si se permiten varias aplicaciones de la misma promoción.
- FK compuesta al pedido; guardar snapshot aunque la promoción se archive.

## Índices para las pantallas previstas

Crear índices según consultas reales y revisar con `EXPLAIN ANALYZE`; no indexar cada columna sin medir.

- Slug público: índice único sobre `lower(restaurants.slug)`.
- Carta pública: `menu_categories (restaurant_id, is_published, position)`.
- Productos por categoría: `menu_items (restaurant_id, category_id, is_published, is_available, position)`.
- POS por estado y recencia: `orders (restaurant_id, status_id, placed_at DESC)`.
- Pedidos de un domiciliario: `orders (restaurant_id, courier_id, placed_at DESC)`.
- Historial de un pedido: `order_status_events (restaurant_id, order_id, created_at)`.
- Domiciliarios elegibles: `couriers (restaurant_id, is_active, name)`.
- Cobertura de domiciliarios: índice inverso `courier_delivery_zones (restaurant_id, delivery_zone_id, courier_id)`.

## Reglas de integridad multi-restaurante

- Cada recurso administrativo lleva `restaurant_id` y el backend determina su valor usando la identidad autenticada y `restaurant_memberships`.
- Usar FKs compuestas `(restaurant_id, foreign_id)` para impedir que, por ejemplo, un pedido de Restaurante A apunte a la zona o domiciliario de Restaurante B.
- No exponer credenciales de la base en Angular. Las rutas públicas reciben el slug y devuelven solo la carta publicada.
- Un guard de Angular solo mejora la navegación. La autorización real ocurre en la API para cada lectura y escritura.
- PostgreSQL Row-Level Security puede añadirse como defensa adicional, pero debe probarse cuidadosamente con el pool de conexiones; no reemplaza el control de acceso del backend.
- Roles mínimos: `owner`, `admin` y `staff`; validar qué puede hacer cada rol antes de habilitarlos en la interfaz.
- No borrar físicamente pedidos, historial, domiciliarios o estados con referencias históricas; usar estados de archivado/desactivado y políticas de retención.

## Transacciones críticas

### Aceptar un pedido y asignar domiciliario

En una única transacción del servidor:

1. Leer y bloquear/validar el pedido, confirmando que sigue en `received`.
2. Verificar que el domiciliario está activo, pertenece al restaurante y cubre la zona del pedido.
3. Verificar que la transición permite asignar domiciliario.
4. Actualizar `orders.status_id` y `orders.courier_id`.
5. Insertar `order_status_events` con el estado anterior, nuevo estado y domiciliario.
6. Confirmar la transacción; ante cualquier fallo, no cambiar ni el pedido ni su historial.

### Crear un pedido desde la carta

1. El navegador envía productos, cantidades, zona, dirección e `Idempotency-Key`; nunca se considera fiable el precio enviado por el cliente.
2. El servidor vuelve a leer precios, disponibilidad, promociones y tarifa desde la base.
3. En una transacción valida el slug/restaurante y crea `orders`, `order_items`, `order_promotions` y el primer `order_status_events`.
4. Devuelve el número y resumen del pedido; después el cliente puede abrir WhatsApp con ese resumen.

El prototipo actual solo abre `wa.me` con texto preparado. Ese enlace no crea una fila en la base ni notifica automáticamente al POS. Para que aparezcan pedidos reales hay que crear el pedido en la API antes de abrir WhatsApp, o integrar WhatsApp Business Platform y procesar sus webhooks autenticados.

### Flujo de onboarding Meta

1. Un usuario autenticado solicita iniciar la conexión para un restaurante al que pertenece.
2. El backend crea y valida un `state` temporal asociado a la sesión y devuelve la configuración necesaria para abrir Embedded Signup v4.
3. El restaurante inicia sesión directamente con Meta, elige sus activos y concede los permisos solicitados. La plataforma no recibe ni pide contraseñas de Meta, códigos SMS o contraseñas de WhatsApp.
4. El navegador devuelve al backend el código intercambiable y los identificadores necesarios. El backend valida `state`, intercambia el código servidor-a-servidor, registra/valida el número, guarda el secreto en Secrets Manager y persiste `waba_id`, `phone_number_id` y estado.
5. El backend suscribe la aplicación a webhooks del WABA y marca la conexión como activa solo después de completar y verificar los pasos requeridos.
6. Para desconectar, revocar permisos/activos según el flujo permitido por Meta, eliminar o rotar el secreto y conservar un registro de auditoría sin conservar el token.

El Embedded Signup depende de la versión, permisos y estatus de la aplicación de Meta. Meta anunció la deprecación de Embedded Signup v2 el 15 de octubre de 2026; una integración nueva debe construirse contra la versión vigente (v4 en la documentación consultada) y volver a comprobar la guía oficial justo antes de implementar.

### Mensajes automáticos, plantillas y consentimiento

- Una respuesta automática al mensaje entrante del cliente debe respetar la ventana de atención de WhatsApp y la política vigente.
- Los mensajes iniciados por el restaurante fuera de esa ventana requieren una plantilla aprobada de la categoría aplicable.
- Registrar consentimiento por restaurante, cliente y propósito. El consentimiento para actualizaciones de servicio no implica consentimiento de marketing.
- Respetar opt-out y preferencias del usuario, y reflejarlos en `whatsapp_consents`.
- Registrar ID externo, tipo, timestamps y estado de entrega de cada mensaje para deduplicar callbacks y dar soporte.
- La tarifa de mensajes depende de las reglas actuales de Meta, categoría, país y tipo de mensaje. Consultar la tarifa oficial al momento del envío; no codificar precios de Meta como constantes.

## API conceptual

```text
GET    /api/public/restaurants/{slug}/menu
POST   /api/public/restaurants/{slug}/orders
GET    /api/admin/orders?status={statusId}&from={date}&to={date}
PATCH  /api/admin/orders/{orderId}/status
POST   /api/admin/orders/{orderId}/assign-courier
GET    /api/admin/couriers
POST   /api/admin/couriers
PATCH  /api/admin/couriers/{courierId}
GET    /api/admin/menu
POST   /api/admin/menu/categories
POST   /api/admin/menu/items
GET    /api/admin/whatsapp/connection
POST   /api/admin/whatsapp/embedded-signup/session
POST   /api/admin/whatsapp/embedded-signup/exchange
DELETE /api/admin/whatsapp/connections/{connectionId}
GET    /api/admin/whatsapp/settings
PUT    /api/admin/whatsapp/settings
GET    /api/admin/whatsapp/templates
POST   /api/admin/whatsapp/templates
GET    /api/admin/whatsapp/conversations
GET    /api/admin/whatsapp/conversations/{conversationId}/messages
POST   /api/admin/whatsapp/conversations/{conversationId}/messages
GET    /api/admin/reports/sales?from={date}&to={date}
GET    /api/webhooks/meta/whatsapp
POST   /api/webhooks/meta/whatsapp
```

Las rutas `/api/admin/*` exigen identidad verificada y pertenencia del usuario al restaurante. El servidor no confía en el slug o `restaurant_id` proporcionado por el cliente para autorizar una escritura.

El reporte de ventas debe definir en backend qué estados cuentan como venta. En el MVP sin pagos, una cifra de ventas debe llamarse explícitamente pedidos aceptados/entregados o venta bruta de pedidos, excluir cancelaciones y reflejar descuentos y moneda; no presentarla como ingreso cobrado si no existe integración de pagos.

Los endpoints `embedded-signup/*` son solo conceptuales: implementar el intercambio de código y el `state` anti-CSRF exactamente según la documentación vigente de Meta. El endpoint webhook debe validar el challenge de verificación en GET, validar la firma de las notificaciones POST, resolver el tenant por `phone_number_id`, guardar el evento idempotentemente y responder rápidamente; el trabajo pesado se envía a una cola/worker.

## DynamoDB: cuándo reconsiderarlo

DynamoDB sería una alternativa razonable si más adelante tenemos patrones de acceso estables, tráfico muy alto con latencia predecible, o una parte del sistema se beneficia claramente de lecturas/escrituras masivas por clave. El diseño tendría que partir de una lista completa de accesos (DynamoDB no se diseña igual que una base SQL normalizada), con entidades agregadas, claves compuestas e índices secundarios mantenidos deliberadamente.

Sus transacciones no eliminan ese trabajo: son transacciones ACID entre elementos dentro de los límites del servicio, pero no añaden joins SQL ni claves foráneas. Para el menú y el panel que aún están evolucionando, PostgreSQL reduce complejidad y facilita mantener integridad relacional.

No hay que migrar por anticipado. Si telemetría o eventos futuros requieren DynamoDB, se puede añadir como servicio especializado sin convertirlo en la fuente principal de restaurantes, cartas y pedidos.

## Migraciones, pruebas y operación

- Mantener el esquema como migraciones SQL revisadas y versionadas; no modificar la base manualmente en producción.
- Probar aislamiento entre dos restaurantes: ninguna lectura, edición, pedido, promoción o asignación debe cruzar el límite de tenant.
- Probar conflictos de concurrencia al aceptar/asignar el mismo pedido desde dos sesiones.
- Probar reintentos idempotentes al crear pedidos.
- Guardar cambios de estado como eventos append-only, no sobrescribir el historial.
- Usar backups y recuperación a punto en el tiempo; practicar restauraciones.
- Añadir métricas y alertas de errores, latencia, conexiones, almacenamiento, backups y fallos de entrega de eventos.
- Las imágenes se cargan a S3 con URL prefirmada validada por backend; validar tamaño, MIME, extensión y permisos, y almacenar la key, no una URL arbitraria como dato confiable.

## Plan de implementación

1. Elegir y desplegar RDS PostgreSQL para desarrollo, definir migraciones e identidad de usuario/membresía.
2. Crear restaurantes, categorías, productos, zonas, domiciliarios y estados con sus claves compuestas e índices iniciales.
3. Conectar la carta pública por slug a un endpoint que solo expone contenido publicado.
4. Conectar el panel de carta y domiciliarios a endpoints autenticados.
5. Persistir pedidos con precios recalculados por backend e idempotencia; conectar el POS a consultas/actualizaciones transaccionales.
6. Crear Meta App de tipo apropiado, validar elegibilidad como Tech Provider, permisos, App Review y Embedded Signup v4 con un restaurante de prueba.
7. Implementar callback seguro, almacenamiento de token en Secrets Manager, conexión por WABA/número y webhook central con deduplicación.
8. Guardar las preferencias WhatsApp, plantillas aprobadas, consentimiento, conversaciones y mensajes; habilitar automatizaciones solo tras validar reglas y costos vigentes.
9. Añadir promociones, métricas y requisitos de sucursales solo tras definir sus reglas comerciales.

## Referencias

- [AWS: empezar a modelar datos en DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-modeling-nosql.html)
- [AWS: transacciones de DynamoDB](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/transaction-apis.html)
- [AWS: Amazon RDS for PostgreSQL](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_PostgreSQL.html)
- [AWS: Amazon RDS Proxy](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html)
- [AWS: Aurora Serverless v2 y casos de uso](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-serverless-v2.html)
- [PostgreSQL: constraints, claves foráneas e integridad referencial](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [PostgreSQL: políticas de Row-Level Security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html)
- [Meta: Embedded Signup v4](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/version-4)
- [Meta: coexistencia con WhatsApp Business App](https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users)
