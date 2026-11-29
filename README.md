# Plataforma de restaurantes — copia mejorada

Prototipo Angular que conserva la portada de Plataforma y la carta de Sabor Verde. Incluye panel demo, gestión de carta, domiciliarios, POS, preferencias de WhatsApp y reportes ilustrativos.

## Requisitos y ejecución local

Validado con Node **24.19.0** y npm **11.17.0**. Angular 22.2.0 declara Node `^22.22.3 || ^24.15.0 || >=26.0.0`. El archivo de bloqueo fija las versiones de dependencias.

Desde esta carpeta, en PowerShell:

```powershell
npm.cmd ci
npm.cmd start -- --host 127.0.0.1
```

Abre `http://127.0.0.1:4200`. No se necesita una CLI de Angular instalada globalmente. En otras terminales puede usarse `npm` en lugar de `npm.cmd`.

## Despliegue en Vercel

URL de producción: https://angular-proyecto-mejorado.vercel.app

La configuración de `vercel.json` instala con `npm ci`, compila con `npm run build` y publica `dist/angular-proyecto/browser`. Las rutas de Angular se resuelven a `index.html` para permitir enlaces directos y recargas. `package.json` selecciona Node 24 para el entorno de construcción.

Desde esta carpeta, para publicar o actualizar la versión de producción:

```powershell
npx.cmd --yes vercel@62.2.0 login
npx.cmd --yes vercel@62.2.0 --prod
```

La primera publicación vincula esta carpeta con un proyecto de tu cuenta. No se necesita GitHub ni variables de entorno para este prototipo. `.vercel` contiene la vinculación local y está excluido del control de versiones.

La publicación conserva el funcionamiento de demostración descrito abajo; no agrega backend ni persistencia.

## Comprobaciones locales

```powershell
npm.cmd run build
npm.cmd run typecheck
npm.cmd test -- --watch=false
npm.cmd run test:aot
npm.cmd audit
```

`build` produce la aplicación optimizada en `dist/angular-proyecto/browser`. `typecheck` comprueba TypeScript y plantillas estrictas con Angular. `test` conserva el ejecutor oficial de Angular/Vitest. `test:aot` compila las mismas pruebas con Angular AOT y las ejecuta con Vitest/jsdom; permite verificarlas cuando el paso de esbuild del ejecutor oficial no puede resolver directorios en un entorno restringido. No sustituye pruebas de navegador ni desactiva validaciones. Los archivos generados de pruebas se regeneran en `.angular/test-aot`.

El proyecto no tiene una configuración de E2E ni un comando de lint. Consulta los resultados, cobertura de revisión y limitaciones en [MEJORAS.md](MEJORAS.md).

## Rutas

- `/`: portada; `/privacidad`, `/terminos`, `/cookies`: textos provisionales.
- `/r/sabor-verde`: carta, categorías, carrito y zonas de domicilio. Otro slug muestra restaurante no disponible.
- `/admin/login`: acceso de demostración con datos ficticios; no verifica identidad.
- `/admin/menu`, `/admin/pos`, `/admin/couriers`: catálogo, pedidos de ejemplo y equipo de entrega.
- `/admin/settings`: configuración pendiente.
- `/admin/whatsapp/connection`, `/admin/whatsapp/messages`: integración pendiente y preferencias temporales.
- `/admin/reports`: cifras sintéticas y filtros de fecha.

## Estado del prototipo

Los cambios del catálogo, domiciliarios, preferencias y tablero viven en memoria y se pierden al recargar. El POS conserva estados y asignaciones al navegar entre secciones de esta misma aplicación. Los reportes usan ejemplos independientes y no reflejan operaciones del POS.

Usa datos ficticios en el acceso demo. No hay backend, persistencia, autenticación real, pagos ni conexión a Meta. Los guards controlan navegación del cliente; el servidor deberá validar identidad, permisos, restaurante, precios, inventario y pedidos. Abrir WhatsApp prepara un mensaje y el cliente completa su envío; no registra un pedido.

Se conservaron las dependencias. La configuración de despliegue selecciona Node 24 y se publicó el prototipo en Vercel. La documentación anterior de recomendaciones se conserva en `MEJORAS-ANTERIORES.md`; `ESTRATEGIA.md` y `diseño de base de datos.md` describen trabajo futuro.
