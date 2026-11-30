# Revisión y mejoras del proyecto

Fecha: **30 de septiembre de 2026**. Revisión, implementación y comprobaciones locales concluidas hasta donde permite el entorno. La validación visual real queda pendiente por un bloqueo del navegador.

## Ubicación, copia e integridad

- Original: `C:\Users\Usuario\Desktop\angular-proyecto`.
- Copia independiente: `C:\Users\Usuario\Desktop\angular proyecto mejorado`.
- Este informe: `C:\Users\Usuario\Desktop\angular proyecto mejorado\MEJORAS.md`.
- Windows señala `C:\Users\Usuario\Desktop` como escritorio. Se comprobó el registro de carpetas de usuario y las ubicaciones candidatas de OneDrive; no se encontró una redirección activa. El nombre real del proyecto utiliza guion.
- El destino no existía. Se copió sin sobrescribir una carpeta anterior y se verificaron **80 archivos propios y recursos mediante SHA-256** antes de editar.
- Se excluyeron de la copia `.git`, `node_modules`, `.angular` y `dist`: historial del repositorio y archivos regenerables. Se conservaron código, recursos, configuración y `package-lock.json`.
- Se abrió la copia con `code.cmd -n`; el comando de Visual Studio Code terminó con código 0. La herramienta de este entorno no permite inspeccionar ventanas nativas.
- El anterior `mejoras.md` se conservó **íntegro** como `MEJORAS-ANTERIORES.md`; Windows no distingue ese nombre del `MEJORAS.md` solicitado.
- Comprobación final: **0 diferencias en los 80 archivos originales**. El archivo de bloqueo de la copia y el informe anterior conservan sus hashes originales. No se publicó, desplegó ni hizo push; no se modificaron datos o servicios de producción.

## Estado inicial y tecnologías

Aplicación standalone con Angular/CLI/CDK **22.2.0**, TypeScript **6.0.3**, RxJS **7.8.2**, Vitest **5.0.2**, jsdom **30.1.1**, tslib **2.8.1** y Prettier **3.9.9**, según las dependencias instaladas desde el bloqueo. El rango declarado de TypeScript era `~6.0.2`; la versión fijada en el bloqueo es 6.0.3.

Entorno comprobado: Node **24.19.0**, npm **11.17.0**. `npm ci` terminó con código 0. Los requisitos de Node declarados por Angular instalado son `^22.22.3 || ^24.15.0 || >=26.0.0`.

Se utilizan signals, formularios reactivos y Signal Forms, CDK para arrastre y foco, imágenes optimizadas y rutas cargadas de forma diferida. Hay portada corporativa, páginas legales provisionales, carta pública, acceso demo, editor de carta, POS, domiciliarios, configuración pendiente, preferencias de WhatsApp y reportes sintéticos.

**No existe backend implementado**, API, base de datos, subida de archivos, sesión real, pagos ni conexión a Meta. `diseño de base de datos.md` es una propuesta, no una migración ejecutable. La sesión demo no verifica identidad. Los reportes usan muestras independientes del POS.

| Comprobación inicial | Resultado |
| --- | --- |
| `npm run build` | PASS; paquete inicial 264,80 kB, transferencia estimada 74,57 kB; sin avisos de presupuesto. |
| Pruebas originales con Angular AOT + Vitest/jsdom | **26/26 PASS en 12 suites**, antes de modificar código. |
| `npm audit` | **0 vulnerabilidades conocidas**; 405 dependencias contabilizadas por npm. |
| `npm test -- --watch=false` y servidor `npm start` | Bloqueados por esbuild: `Cannot read directory ../..: Acceso denegado`. Fallo del entorno anterior a los cambios. |
| Navegador inicial | Acceso a `http://127.0.0.1:4200` rechazado; no se obtuvo una inspección visual inicial. |

## Cobertura de revisión

Se revisaron los **62 archivos originales bajo `src`**, incluyendo componentes, stores/servicios, modelos, rutas, formularios, plantillas, estilos, pruebas y textos de la interfaz. También se revisaron los archivos de ejecución, compilación, TypeScript, formato e integración con VS Code. El bloqueo se comprobó mediante instalación reproducible, inspección de versiones y auditoría; no se revisó código interno de dependencias.

| Área | Revisión y decisión |
| --- | --- |
| Arranque, shell, configuración y rutas | Bootstrap, proveedores, carga diferida, títulos, scroll, guards y límites de compilación. Se conservó la arquitectura. |
| Catálogo y editor | Tipos, categorías, productos, precios, URL de imágenes, formularios, disponibilidad, eliminación y presentación del inventario. |
| Carta pública | Slug, filtros, cantidades, carrito, promociones, zonas, totales, enlace de WhatsApp, imágenes, foco y limpieza de suscripciones/scroll. |
| Acceso y navegación administrativa | Sesión demo, retorno de login, navegación hija, logout, enlaces y panel móvil. No se transformó la demo en un sistema de autenticación. |
| POS | Estados, tarjetas, asignación, falta de domiciliarios, arrastre, alternativa por teclado y pérdida de cambios al navegar. |
| Domiciliarios | Modelos, altas, teléfonos, disponibilidad, eliminación, validación y errores asociados. |
| WhatsApp | Elección Cloud API/coexistencia, diálogo informativo, preferencias, horarios, mensajes, vista previa y guardado temporal. La conexión real permanece pendiente. |
| Reportes | Fechas, rangos, métricas, cálculo diario, ranking estimado, estados vacíos y alternativa textual del gráfico. |
| Portada y páginas legales | HTML, CSS, navegación, animaciones, FAQ, datos de ruta y limpieza de IntersectionObserver. Se conservaron diseño y textos provisionales. |
| Datos del restaurante | Componente informativo sin API ni formulario; no se añadió una función futura sin contrato acordado. |
| Pruebas y herramientas | Se ejecutaron las pruebas existentes y se añadieron regresiones. Se mantuvo `ng test`; se agregó un ejecutor AOT reproducible para el entorno restringido. |

La revisión de seguridad no encontró uso de `innerHTML`, bypass de sanitización, `eval`, almacenamiento persistente de sesión, peticiones HTTP o suscripciones manuales sin liberar en el código de aplicación. Se revisaron los enlaces externos y las modificaciones del DOM presentes. No se encontraron credenciales reales en las fuentes revisadas ni coincidencias con los patrones de claves examinados; esto no equivale a una certificación completa de ausencia de secretos.

Exclusiones explícitas: código de terceros, cachés, compilaciones e historial Git; favicon binario conservado sin cambio, fuera del análisis textual; documentación conceptual de AWS/PostgreSQL fuera de validación de infraestructura; textos legales fuera de revisión jurídica. No hay backend sobre el que ejecutar pruebas de autorización o persistencia. Al final del informe figura el inventario por archivo, con el motivo aplicable.

## Mejoras implementadas

### M01 — Tipado y plantillas estrictas — Calidad — P1

**Problema e impacto:** la configuración no activaba `strict` ni `strictTemplates`, dejando menos comprobaciones para valores nulos y contratos de plantillas.

**Archivos:** `tsconfig.json`, `package.json`.

**Cambio y justificación:** se activaron ambas opciones y se añadió `npm run typecheck` con el compilador de Angular. No se relajó ni desactivó ninguna validación existente.

**Validación:** `npm run typecheck`, `tsc -p tsconfig.spec.json --noEmit` y compilación de producción: PASS. La compilación AOT de las pruebas también verifica tipos y plantillas.

**Límite:** el tipado estático no sustituye validación de datos recibidos de una futura API.

### M02 — Entradas válidas en catálogo y editor — Seguridad/estabilidad — P1

**Problema e impacto:** nombres con solo espacios se ignoraban sin error; la expresión regular aceptaba URL incompletas y URL con credenciales; el store admitía precios no finitos y categorías inexistentes si se saltaba el formulario. El paso nativo de 500 podía impedir un precio que el modelo aceptaba.

**Archivos:** `src/app/core/input-validation.ts`, `src/app/core/restaurant-catalog.store.ts`, `src/app/features/restaurant-admin/restaurant-admin.page.{ts,html,css}` y sus pruebas.

**Cambio y justificación:** validadores reutilizables de contenido recortado, precios positivos finitos y URL HTTP/HTTPS parseadas, sin credenciales ni espacios internos. Se verifica la categoría tanto en formulario como en el límite del store. Las altas normalizan nombres, descripciones e imágenes. Se ajustó el control de precio para admitir valores válidos sin imponer múltiplos de 500 y se añadieron errores asociados a controles.

**Validación:** pruebas de URL malformadas/esquemas no permitidos, contenido vacío, precios inválidos, categoría desconocida, normalización, IDs, alta real de producto y mensajes accesibles: PASS.

**Límite:** son protecciones del cliente. El servidor deberá repetir validación y autorización. Las URL HTTP se conservan por compatibilidad con el prototipo; antes de producción debe definirse alojamiento de imágenes con HTTPS, permisos y límites.

### M03 — Perfiles y teléfonos de domiciliarios — Estabilidad — P1

**Problema e impacto:** el teléfono admitía siete separadores sin un solo dígito; nombre y zona podían terminar vacíos después de recortar. Se podían crear perfiles inutilizables para asignaciones.

**Archivos:** `src/app/features/admin/couriers/courier-directory.store.ts`, `courier-management-page.component.{ts,html,css}`, `src/app/core/input-validation.ts` y pruebas.

**Cambio y justificación:** se cuentan entre 7 y 15 dígitos reales, permitiendo formato habitual; se validan contenido y longitudes de nombre/zona y medio de transporte, también en el store. Los errores se enlazan a los campos mediante ARIA.

**Validación:** perfiles vacíos, teléfono sin dígitos, teléfono internacional formateado, alta normalizada, pausar/activar y error de formulario: PASS.

**Límite:** el formato no prueba que el número exista ni que pertenezca a una persona.

### M04 — Carta correcta y recursos fallidos — Navegación/estabilidad — P1

**Problema e impacto:** cualquier `/r/:slug` mostraba Sabor Verde; podía aparentar que un enlace incorrecto pertenecía a otro restaurante. Una imagen externa fallida dejaba un recurso roto. El número de WhatsApp se concatenaba sin comprobar su formato.

**Archivos:** `src/app/features/public-order/public-order-page.component.{ts,html,css,spec.ts}`.

**Cambio y justificación:** se observa el slug y se compara con el único catálogo demo existente; los desconocidos muestran restaurante no disponible, con enlaces de recuperación. Se limpia el pedido al pasar a un restaurante inexistente. Las imágenes fallidas tienen un sustituto accesible sin eliminar el producto. Se rechazan cantidades no enteras/IDs no disponibles y se comprueba el número antes de construir el enlace con `URL`/`searchParams`; se mantienen `noopener,noreferrer` y se muestra un error si abrir la ventana arroja una excepción.

**Validación:** slug desconocido y cambio de parámetros, filtros, alta y eliminación de última unidad, imagen fallida, carta y carrito móvil/escritorio, zona y total, mensaje de WhatsApp simulado y número inválido: PASS. `window.open` está simulado; no se abrió WhatsApp ni se envió un mensaje.

**Límite:** no hay resolución de restaurantes contra un backend. El número y las imágenes siguen siendo de demostración. El retorno nulo de `window.open` con `noopener` no demuestra por sí solo un bloqueo de ventanas emergentes, por lo que no se presenta como error confirmado.

### M05 — Retorno del login y guards de rutas hijas — Seguridad del cliente — P1

**Problema e impacto:** se aceptaba cualquier retorno que empezase por `/admin/`, incluidos destinos inexistentes o el propio login; el guard del padre no revalidaba todas las navegaciones entre hijos. La contraseña demo permanecía en el control durante la transición.

**Archivos:** `src/app/app.routes.ts`, `src/app/features/admin/auth/admin-login-page.component.ts`, pruebas de login y `src/app/features/website/website-routing.spec.ts`.

**Cambio y justificación:** se parsea el retorno y se permite solo una ruta administrativa conocida del outlet principal; se excluyen destinos externos y secundarios. Se agrega `canActivateChild` y se limpia el campo de contraseña con el mecanismo de reset de Signal Forms.

**Validación:** cinco destinos inválidos redirigen al destino seguro; login demo válido, contraseña limpiada y navegación entre hijos tras cerrar sesión: PASS. Los guards y el servicio existentes conservan sus pruebas.

**Límite:** **no implementa autenticación real**. La demo sigue aceptando datos ficticios válidos; los guards no protegen una API ni aíslan restaurantes en el servidor.

### M06 — POS conservado y usable con teclado — Estabilidad/estructura/accesibilidad — P1

**Problema e impacto:** pedidos, estados y asignaciones se reiniciaban al salir de la página, pese a describirse como estado de sesión. Las tarjetas indicaban una acción con la tecla espacio que CDK no proporcionaba; los estados personalizados solo podían alcanzarse mediante arrastre.

**Archivos:** nuevo `src/app/features/admin/pos/delivery-board.store.ts`, `delivery-pos-page.component.{ts,html,css}` y sus pruebas.

**Cambio y justificación:** el estado de negocio pasa a un store de sesión, separado del estado del diálogo y filtros. Se validan destinos y nombres de estado, se rechazan duplicados y se conserva la exigencia de asignar un domiciliario al aceptar. Se añade un selector nativo por pedido para moverlo con teclado, se elimina la instrucción incorrecta y se etiqueta el diálogo. El arrastre se conserva con su asa; el resto de la tarjeta puede desplazarse en pantallas táctiles.

**Validación:** cambio mediante selector, reconstrucción de página sin perder el pedido movido, alta de estados, destinos inexistentes, estados duplicados, asignación requerida y falta de domiciliarios: PASS.

**Límite:** los cambios siguen en memoria y se pierden al recargar. Arrastre táctil, foco del diálogo y lector de pantalla requieren comprobación real en navegador. Los reportes permanecen independientes del POS.

### M07 — Fechas y gráfico de reportes — Estabilidad/accesibilidad — P1

**Problema e impacto:** `dailySales` podía calcularse con fechas vacías o inválidas y formatear una fecha no válida. Se aceptaban 91 días contando ambos extremos, pero el gráfico truncaba a 90; también faltaba una alternativa textual para los valores del gráfico.

**Archivos:** `src/app/features/admin/reports/reports-page.component.{ts,html,css,spec.ts}`.

**Cambio y justificación:** fechas de calendario estrictas, rechazo de fechas futuras/rangos invertidos y límite de 90 días **incluyendo ambos extremos**. El gráfico retorna vacío si el rango es inválido y muestra todos los días del rango válido. Se añaden cifras por día desplegables y `aria-pressed` a rangos rápidos.

**Validación:** fecha vacía sin excepción, rango válido de 90 puntos/cifras, rechazo del día 91, fecha futura, filtros rápidos y renderizado de reportes: PASS.

**Límite:** cifras sintéticas. El ranking reparte de forma aproximada el total de cada pedido entre unidades y se mantiene etiquetado como estimado; ventas reales requieren importes de líneas persistidas, política de estados y zona horaria del restaurante.

### M08 — Preferencias de WhatsApp coherentes — Formularios/estabilidad — P1

**Problema e impacto:** campos inválidos ocultos bloqueaban guardar al desactivar un mensaje. Horarios vacíos o iguales podían guardarse sin explicar el error. El aviso de guardado permanecía visible después de editar.

**Archivos:** `src/app/features/admin/whatsapp/whatsapp-messaging-settings-page.component.{ts,html,css,spec.ts}`.

**Cambio y justificación:** la validación de mensajes/horarios se desactiva cuando la opción está apagada; al activarla se exige contenido y horas válidas diferentes. Se permite un horario que cruza medianoche, sin imponer una nueva regla de negocio. Se muestran errores por campo y se retira el aviso de guardado al cambiar el modelo. Se evita doble envío durante submission.

**Validación:** guardar con mensaje inválido apagado, retirada del aviso al editar, horario incompleto rechazado y contenido HTML mostrado como texto: PASS. Las pruebas de conexión/coexistencia originales pasan.

**Límite:** solo preferencias en memoria. No se enviaron mensajes ni se inició sesión en Meta; ejecución de horarios/automatización necesita backend y contrato de zona horaria.

### M09 — Accesibilidad y ajustes visuales graduales — Interfaz — P2

**Problema e impacto:** la navegación lateral móvil carecía de contención de foco y cierre con Escape; el contenido de fondo seguía disponible. Había campos de error sin asociación, un `main` dentro de otro, controles pequeños y foco público naranja con contraste insuficiente sobre blanco.

**Archivos:** `src/styles.css`, layout administrativo, páginas de acceso/carta/editor/domiciliarios/preferencias/POS/reportes y sus pruebas.

**Cambio y justificación:** foco contenido con CDK, fondo `inert`, cierre móvil explícito/Escape, restauración de scroll y limpieza al destruir/cambiar viewport. Se añadieron enlaces para saltar al contenido, foco visible en controles, jerarquía de títulos y etiquetas/errores asociados. Se retiró el `main` anidado. Ajustes puntuales de fuentes y controles de 44 px en formularios, campos flexibles y acciones que pueden envolver en pantallas estrechas; se respeta movimiento reducido. Se conservaron paleta, contenido, navegación y distribución general.

**Validación:** pruebas de DOM de diálogo móvil, Escape, `inert`, restauración de scroll, cambio a escritorio, destrucción y asociación de errores: PASS. Cálculo de contraste del indicador sobre blanco: naranja anterior **2,28:1**; verde del proyecto **8,76:1** y azul del panel **9,22:1**.

**Límite:** los ratios son cálculos sobre colores declarados, no una auditoría visual de todos los elementos. El navegador no pudo inspeccionarse; adaptación, zoom, foco real y contraste de toda la interfaz quedan por comprobar. No hay AXE/E2E configurados. jsdom advierte que `cdkFocusInitial` no resulta enfocable en su entorno sin layout; no se ocultó esa advertencia ni se afirmó verificación del foco real.

### M10 — Trabajo de formato y privacidad de referencias — Rendimiento/seguridad — P2

**Problema e impacto:** la carta y el editor construían un `Intl.NumberFormat` nuevo en cada invocación de plantilla. Las solicitudes externas podían incluir la dirección de la página como referrer.

**Archivos:** componentes de carta y editor; `src/index.html`.

**Cambio y justificación:** se reutiliza un formateador por módulo, como ya hacían otras páginas, y se declara política `no-referrer`. Se conservaron imágenes optimizadas y carga diferida existentes; no se añadieron optimizaciones sin evidencia.

**Validación:** pruebas de precios, totales y mensaje mantienen el formato colombiano; build PASS. Paquete inicial final **264,80 kB**, transferencia estimada **73,66 kB**, sin avisos de presupuesto.

**Límite:** no se midió tiempo de CPU ni Web Vitals, por lo que no se atribuye una mejora de velocidad al tamaño estimado. `no-referrer` no oculta IP/datos técnicos a proveedores, ni el texto que el usuario decide abrir en WhatsApp.

### M11 — Comprobaciones reproducibles y documentación — Mantenimiento — P2

**Problema e impacto:** las pruebas oficiales no podían ejecutarse en el sandbox; VS Code apuntaba a un puerto de Karma aunque el proyecto usa Vitest, y el matcher de tareas no coincidía con los mensajes actuales. El README mencionaba E2E sin una configuración instalada.

**Archivos:** `scripts/test-aot.mjs`, `scripts/test-setup.mjs`, `package.json`, `.vscode/{launch,tasks}.json`, `README.md`, `ESTRATEGIA.md`, este informe y pruebas añadidas/ampliadas.

**Cambio y justificación:** ejecutor alternativo para las mismas pruebas: compila con Angular AOT y ejecuta Vitest/jsdom, conserva validación estricta, aislamiento, cleanup y salida fallida si hay errores. Regenera solo su directorio de salida verificado dentro de la copia. Se mantiene intacto el comando oficial de pruebas y se corrigen las instrucciones/configuración de herramientas. Se preserva el informe anterior.

**Validación:** baseline 26/26 y final **60/60 en 17 suites**; **34 pruebas añadidas**, sin eliminar las existentes. Compilación, tipado y pruebas finalizaron con código 0.

**Límite:** el camino oficial de `ng test` y el inicio de `ng serve` siguen bloqueados en este sandbox por permisos del directorio padre. El ejecutor alternativo prueba AOT en jsdom; no es una prueba de navegador. Las configuraciones de depuración de VS Code se revisaron, pero no se verificó una sesión de depuración interactiva.

## Resultados finales y diferencias frente al inicio

| Comprobación | Resultado final |
| --- | --- |
| Producción: `npm.cmd run build` | **PASS**, código 0; presupuestos conservados, sin advertencias. |
| Angular estricto: `npm.cmd run typecheck` | **PASS**, código 0. |
| Tipos de pruebas: `tsc -p tsconfig.spec.json --noEmit` | **PASS**, código 0. |
| `npm.cmd run test:aot` | **60 PASS, 17 suites**, código 0; antes eran 26 PASS, 12 suites. |
| Dependencias | **0 conocidas en la auditoría inicial**, misma gráfica/bloqueo al finalizar. No se modificó ninguna dependencia. |
| Integridad del original | **80/80 hashes originales coinciden; 0 cambios**. |
| Portada, rutas legales, login/guards, carta/carrito, menú, POS/asignación, domiciliarios, preferencias, reportes | Cubiertos mediante pruebas de componentes/stores y navegación. |
| Navegador antes/después, drag táctil, contraste global, zoom, lector de pantalla, foco real | **No verificados** por bloqueo guardado de navegador. |
| `npm test`/`npm start` dentro del sandbox | Fallo ambiental previo de resolución de directorios. Una ejecución de build con redirección de salida también reprodujo ese bloqueo; el comando de build directo autorizado pasó. |
| Servicios externos, backend, autenticación real y persistencia | No disponibles/no implementados; no se ejecutaron operaciones reales. |

Las nuevas pruebas detectaron durante el trabajo una limpieza incompleta del control de contraseña y un proveedor de rutas que faltaba en una nueva prueba de POS. Se corrigieron con el reset de Signal Forms y una configuración de TestBed representativa. La ejecución final completa pasa; no se eliminaron pruebas ni se silenciaron errores.

## Dependencias y ejecución

**Dependencias añadidas, eliminadas o actualizadas: ninguna.** Se conservaron las versiones fijadas y el hash de `package-lock.json`; solo se añadieron scripts npm. No se ejecutó `npm audit fix` ni una actualización masiva.

Desde la copia, en PowerShell:

```powershell
npm.cmd ci
npm.cmd start -- --host 127.0.0.1
```

Abrir `http://127.0.0.1:4200`. Carta demo en `/r/sabor-verde`, panel en `/admin/login`; utiliza datos ficticios. El acceso demo y todos los cambios desaparecen al recargar. El backend no requiere variables de entorno porque no existe aún. Google Fonts e imágenes de Unsplash necesitan conexión; hay sustituto para las imágenes fallidas.

```powershell
npm.cmd run typecheck
npm.cmd run build
npm.cmd test -- --watch=false
npm.cmd run test:aot
npm.cmd audit
```

La compilación se genera en `dist/angular-proyecto/browser`. Si esbuild falla por enumeración del directorio padre en un entorno restringido, `test:aot` permite ejecutar las mismas pruebas; el servidor de desarrollo debe comprobarse desde una terminal local que tenga los permisos normales. No se presenta su arranque como validado en este entorno.

## Pendientes y recomendaciones futuras — no implementadas

1. **P0, servidor:** elegir backend y proveedor de identidad; validar sesión, rol y restaurante en cada operación, aislar tenants y custodiar secretos fuera de Angular. La demo no debe utilizarse como autenticación de un servicio real.
2. **P0, integridad:** persistir catálogo/pedidos con precios, promociones, disponibilidad, tarifa e idempotencia comprobados por servidor. Definir borrador/publicación y límites de cantidades/operaciones según el negocio.
3. **P1, integración:** habilitar Meta con permisos, onboarding, custodia de credenciales y webhooks verificados cuando exista contrato e infraestructura. Definir zona horaria para horarios y criterios contables de reportes; conectar estos a pedidos reales y precios por línea.
4. **P1, validación visual:** habilitar el permiso guardado de navegador para la URL local. Comprobar antes/después o comparar con el original en 320/390/768/1280 px, zoom 200 %, teclado/Tab/Escape, vuelta de foco, arrastre y lectores de pantalla. Ejecutar AXE con contraste real y E2E. No hay capturas de comparación ni certificación WCAG.
5. **P1, hosting:** definir cabeceras CSP con nonces compatibles con Angular y Trusted Types, según el servidor elegido, y política de imágenes/fuentes. No se insertó una CSP restrictiva sin un hosting concreto que pudiera comprobarse.
6. **P2, producto/documentos:** completar datos del restaurante, publicación, imágenes propias, marca y políticas definitivas. Los textos legales son provisionales y requieren revisión jurídica. Las recomendaciones previas archivadas y el diseño de base de datos siguen siendo propuestas.

El primer acceso de navegador fue denegado. Después de la autorización expresa del usuario se volvió a intentar, pero la herramienta informó **una preferencia guardada que bloquea el acceso**. No se intentó eludirla mediante otra URL, navegador o controlador. La revisión visual se declara pendiente con precisión.

Referencias de apoyo consultadas: [Seguridad de Angular](https://angular.dev/best-practices/security), [Validación de Signal Forms](https://angular.dev/guide/forms/signals/validation), [Compatibilidad de versiones](https://angular.dev/reference/versions). Las APIs concretas se contrastaron con las declaraciones de las dependencias instaladas.

## Inventario por archivo

Rutas relativas a la copia. «Revisado» indica análisis de código/configuración; «preservado» no implica comprobación visual ni ejecución de infraestructura propuesta.

| Archivo original | Revisión / disposición |
| --- | --- |
| `.editorconfig` | Revisado; sin cambio justificado. |
| `.github/agents/angular-developer.agent.md` | Contexto/documentación revisados; preservado. No se certifica contenido jurídico o infraestructura futura. |
| `.gitignore` | Revisado; sin cambio justificado. |
| `.prettierrc` | Revisado; sin cambio justificado. |
| `.vscode/extensions.json` | Revisado; sin cambio justificado. |
| `.vscode/launch.json` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `.vscode/tasks.json` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `angular.json` | Revisado; sin cambio justificado. |
| `diseño de base de datos.md` | Especificación conceptual preservada; no es backend ni migración ejecutable. |
| `ESTRATEGIA.md` | Documentación revisada y actualizada al comportamiento final. |
| `mejoras.md` | Contexto revisado; archivado íntegro en MEJORAS-ANTERIORES.md. Nuevo informe en MEJORAS.md. |
| `package-lock.json` | Versiones/gráfica revisadas con npm ci, npm ls y npm audit; sin cambios. |
| `package.json` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `public/favicon.ico` | Recurso binario preservado; fuera de revisión textual. |
| `README.md` | Documentación revisada y actualizada al comportamiento final. |
| `src/app/app.config.ts` | Revisado; sin cambio justificado. |
| `src/app/app.css` | Revisado; sin cambio justificado. |
| `src/app/app.html` | Revisado; sin cambio justificado. |
| `src/app/app.routes.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/app.spec.ts` | Revisado; sin cambio justificado. |
| `src/app/app.ts` | Revisado; sin cambio justificado. |
| `src/app/core/restaurant-catalog.store.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/auth/admin-login-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/auth/admin-login-page.component.html` | Revisado; sin cambio justificado. |
| `src/app/features/admin/auth/admin-login-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/auth/admin-login-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/auth/admin-route.guards.spec.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/auth/admin-route.guards.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/auth/admin-session.service.spec.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/auth/admin-session.service.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/couriers/courier-directory.store.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/couriers/courier-management-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/couriers/courier-management-page.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/couriers/courier-management-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/couriers/courier-management-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/layout/admin-layout.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/layout/admin-layout.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/layout/admin-layout.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/pos/delivery-pos-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/pos/delivery-pos-page.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/pos/delivery-pos-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/pos/delivery-pos-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/reports/reports-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/reports/reports-page.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/reports/reports-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/reports/reports-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/settings/restaurant-settings-page.component.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/whatsapp/whatsapp-connection-page.component.css` | Revisado; sin cambio justificado. |
| `src/app/features/admin/whatsapp/whatsapp-connection-page.component.html` | Revisado; sin cambio justificado. |
| `src/app/features/admin/whatsapp/whatsapp-connection-page.component.spec.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/whatsapp/whatsapp-connection-page.component.ts` | Revisado; sin cambio justificado. |
| `src/app/features/admin/whatsapp/whatsapp-messaging-settings-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/whatsapp/whatsapp-messaging-settings-page.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/whatsapp/whatsapp-messaging-settings-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/whatsapp/whatsapp-messaging-settings-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/admin/whatsapp/whatsapp-settings.store.ts` | Revisado; sin cambio justificado. |
| `src/app/features/public-order/public-order-page.component.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/public-order/public-order-page.component.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/public-order/public-order-page.component.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/public-order/public-order-page.component.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/restaurant-admin/restaurant-admin.page.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/restaurant-admin/restaurant-admin.page.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/restaurant-admin/restaurant-admin.page.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/restaurant-admin/restaurant-admin.page.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/app/features/website/home-page.component.css` | Revisado; sin cambio justificado. |
| `src/app/features/website/home-page.component.html` | Revisado; sin cambio justificado. |
| `src/app/features/website/home-page.component.ts` | Revisado; sin cambio justificado. |
| `src/app/features/website/legal-content.ts` | Revisado; sin cambio justificado. |
| `src/app/features/website/legal-page.component.ts` | Revisado; sin cambio justificado. |
| `src/app/features/website/README.md` | Contexto/documentación revisados; preservado. No se certifica contenido jurídico o infraestructura futura. |
| `src/app/features/website/website-layout.component.css` | Revisado; sin cambio justificado. |
| `src/app/features/website/website-layout.component.html` | Revisado; sin cambio justificado. |
| `src/app/features/website/website-layout.component.ts` | Revisado; sin cambio justificado. |
| `src/app/features/website/website-routing.spec.ts` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/index.html` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `src/main.ts` | Revisado; sin cambio justificado. |
| `src/styles.css` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `tsconfig.app.json` | Revisado; sin cambio justificado. |
| `tsconfig.json` | Revisado y modificado; cubierto por las mejoras y comprobaciones descritas. |
| `tsconfig.spec.json` | Revisado; sin cambio justificado. |

Archivos nuevos revisados y validados:

- `MEJORAS-ANTERIORES.md`: informe anterior archivado con hash original.
- `scripts/test-aot.mjs`: revisión de código/configuración y comprobaciones locales.
- `scripts/test-setup.mjs`: revisión de código/configuración y comprobaciones locales.
- `src/app/core/input-validation.spec.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/core/input-validation.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/core/restaurant-catalog.store.spec.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/features/admin/couriers/courier-directory.store.spec.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/features/admin/layout/admin-layout.component.spec.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/features/admin/pos/delivery-board.store.spec.ts`: revisión de código/configuración y comprobaciones locales.
- `src/app/features/admin/pos/delivery-board.store.ts`: revisión de código/configuración y comprobaciones locales.
