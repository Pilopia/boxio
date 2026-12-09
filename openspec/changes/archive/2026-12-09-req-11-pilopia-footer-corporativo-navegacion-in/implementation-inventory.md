# Inventario de implementación

## Superficies y recursos

- Inicio, menú/configuración, sala privada, partida pública y resultados se componen en `packages/web/src/app.ts`.
- El footer existente era un resumen de sonidos/modo; se reemplaza en el mismo punto común del shell.
- Assets se copian desde `assets/` a `dist/web/assets/` mediante `angular.json`; el prefijo/base-href no cambia.
- El shell SEO es `packages/web/index.html`; el manifest es `packages/web/public/manifest.webmanifest`; Angular genera el service worker desde `packages/web/ngsw-config.json`.

## Referencias históricas

No existen referencias visibles a Beastie Studio en las superficies autorizadas. Se conserva `beasties` en `package-lock.json` como dependencia transitiva del toolchain; no se renombra porque no es identidad visible ni un recurso del juego.

No se modifican motor, audio, datos, APIs, claves `boxio.*`, paquetes ni rutas históricas.
