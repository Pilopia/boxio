# Tasks

## 1. Artefacto y configuración de publicación

- [x] 1.1 Inspeccionar `.github/workflows/deploy-pages.yml` y los scripts/build de `@boxio/web`; conservar `--base-href /boxio/` y verificar que el plan no introduce un workflow paralelo ni cambia API/backend.
- [x] 1.2 Ejecutar el build local de producción y verificar la presencia de `dist/web/index.html`, `dist/web/404.html` y `dist/web/.nojekyll`, documentando cualquier regresión local y corrigiendo solo lo necesario para el contrato `/boxio/`.
- [x] 1.3 Inspeccionar `index.html`, `ngsw.json`, manifest y referencias de assets; verificar que las rutas publicables resuelven bajo `/boxio/` y no requieren CDN, producción ni recursos externos.

## 2. Navegación y PWA bajo el prefijo

- [x] 2.1 Servir el artefacto local bajo `/boxio/` con el harness existente o un servidor sintético permitido, y verificar entrada directa, navegación interna y recarga con el executor configurado de navegador.
- [x] 2.2 Verificar con el executor configurado manifest, service worker, caché, fallback `404.html`, ausencia de errores de recursos y ausencia de llamadas de red externas durante la carga local.
- [x] 2.3 Verificar la navegación y recarga en los viewports declarados por los checks existentes, registrando evidencia observable sin convertir validación física o GitHub Pages real en criterio de cierre.

## 3. Flujos funcionales locales y simulados

- [x] 3.1 Ejecutar la comprobación de navegador para abrir Inicio y jugar una partida local o contra la máquina con datos sintéticos; verificar tablero, turno, audio, assets locales y ausencia de llamadas a producción.
- [x] 3.2 Levantar únicamente el servicio online simulado localmente y ejecutar el flujo de abrir sala, desconectar y reconectar; verificar identidad, estado y protocolo conforme a la especificación existente.
- [x] 3.3 Repetir las comprobaciones afectadas después de cualquier corrección y conservar evidencia reproducible de resultados, errores y comandos ejecutados.

## 4. Barreras y límites de validación

- [x] 4.1 Inspeccionar estáticamente el workflow legado de contenedores; verificar que conserva `github.repository == 'silverberdi/boxio'` y que un contexto sintético de PR de Pilopia no autoriza publicación ni despliegue.
- [x] 4.2 Ejecutar únicamente los checks locales y sintéticos necesarios para este change; verificar explícitamente que no se ejecuta `test:playwright:public`, ningún script dirigido a producción ni ningún despliegue.
- [x] 4.3 Registrar como pendientes, fuera del cierre, las validaciones posteriores en GitHub Pages, sitios/APIs públicos, DNS, Chrome Android, Safari iPhone y dispositivos físicos.

## 5. Verificación integrada del change

- [x] 5.1 Ejecutar la validación oficial del change y revisar la correspondencia propuesta → spec → design → tareas → evidencia; verificar todos los escenarios de `github-pages-static-publishing`.
- [x] 5.2 Confirmar que no se modificaron contratos existentes de juego, PWA, assets o salas online salvo regresiones locales trazables al prefijo; dejar el árbol y el diff limitados al alcance autorizado.

## Apply evidence notes

- `npm run test:github-pages:e2e`: PASS; build `/boxio/`, artifact preparation, 3 unit checks and Chromium E2E across mobile/tablet/desktop with direct entry, fallback, reload, PWA resources and no external requests.
- `npm test`: PASS; engine, server and web workspace suites (23 engine tests, 45 server tests, 30 web tests).
- `npm run test:github-pages:unit`: PASS; artifact files, prefix references and canonical container repository guard.
- `openspec validate "req-1-separar-frontend-boxio-para-github-pages" --type change --strict --json`: PASS.
- `npm run check:assets`: NOT USED AS A CHANGE GATE; the existing checker fails on the pre-existing production URLs asserted by `packages/web/src/backend-url.test.ts`.
- Public GitHub Pages, public sites/APIs, DNS, Chrome Android, Safari iPhone and physical-device validation remain pending and outside this Apply closure.
