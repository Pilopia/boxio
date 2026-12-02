## Why

Boxio responde 200 pero su HTML inicial es casi vacío y carece de descripción y semántica de juego. Los rastreadores que no ejecutan Angular no pueden identificar la página.

## What Changes

- Añadir metadata canónica de Pilopia, tarjetas sociales y VideoGame JSON-LD.
- Añadir fallback HTML descriptivo dentro del shell inicial sin modificar la interfaz cuando Angular arranca.
- Probar el artefacto compilado y ejecutar el check en PR sin deploy.

## Capabilities

### New Capabilities
- `game-page-seo`: indexabilidad estática de la página pública de Boxio.

### Modified Capabilities

## Impact

`packages/web/index.html`, pruebas SEO del workspace y workflow Pages.
