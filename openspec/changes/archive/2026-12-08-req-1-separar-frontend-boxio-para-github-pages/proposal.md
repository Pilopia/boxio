# Proposal

## Why

Boxio necesita una publicación estática reproducible del frontend bajo el subpath `/boxio/` para que el artefacto generado por GitHub Pages pueda cargarse, navegar y recargarse sin romper el shell PWA ni sus recursos locales. La validación de este change debe detectar regresiones locales del bundle y conservar los flujos local, contra máquina y online simulado, sin migrar la API, desplegar ni consultar servicios externos.

## What Changes

- Definir y validar el artefacto estático local de GitHub Pages bajo `/boxio/`, incluyendo `index.html`, `ngsw.json`, manifest, assets, `404.html` y `.nojekyll`.
- Conservar `.github/workflows/deploy-pages.yml` y su configuración existente de `--base-href /boxio/`; corregir únicamente regresiones locales que impidan que el bundle funcione bajo ese prefijo.
- Verificar navegación directa y recarga bajo `/boxio/`, junto con la ejecución local o contra máquina, audio y recursos locales.
- Verificar con un servicio online simulado localmente que abrir una sala y reconectar conserva el comportamiento existente.
- Verificar estáticamente que la condición `github.repository == 'silverberdi/boxio'` del workflow legado de contenedores impide publicar o desplegar contenedores desde la copia Pilopia ante un pull request.
- Añadir pruebas automatizadas locales con datos sintéticos y evidencia reproducible del artefacto; excluir `test:playwright:public`, pruebas dirigidas a producción, despliegues y validaciones físicas posteriores.
- Mantener fuera de alcance la API, el backend, la infraestructura de despliegue, los sitios públicos, otros repositorios, DNS y servicios externos.

## Capabilities

### New Capabilities

- `github-pages-static-publishing`: publicación estática local del frontend Boxio bajo `/boxio/`, con navegación, recarga, PWA y protección del workflow de contenedores.

### Modified Capabilities

- Ninguna. Las capacidades existentes de PWA, assets, juego local y salas privadas conservan sus contratos; este change añade el contrato de empaquetado y ejecución bajo el prefijo de publicación y prueba sus regresiones localmente.

## Impact

- Afecta el artefacto de build de `@boxio/web`, los checks y pruebas locales que inspeccionan `dist/web`, y la configuración ya existente de GitHub Pages únicamente cuando una regresión local impida el contrato `/boxio/`.
- No cambia endpoints, protocolo online, persistencia, backend ni workflows de publicación de contenedores; estos últimos solo se inspeccionan estáticamente para conservar su guardia de repositorio.
- Reutiliza el tooling y los tests declarados por el repositorio, incluyendo el executor configurado para comprobaciones de navegador, con servicios online simulados localmente.
