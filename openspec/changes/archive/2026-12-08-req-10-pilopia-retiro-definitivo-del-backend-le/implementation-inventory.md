# Inventario de implementación y retiro

## Candidatos exclusivos retirados

| Superficie | Acción | Evidencia de retiro |
|---|---|---|
| `packages/server/` y sus migraciones | Retirar | No es workspace retenido; los flujos web usan fixtures sintéticos comunes |
| `ops/bootstrap/api/`, `ops/bootstrap/web/`, `ops/server/` | Retirar | Exclusivos de imágenes, compose y operación del backend local |
| `.github/workflows/container-release.yml` | Retirar | Publicaba contenedores y ejecutaba el gate PostgreSQL legado |
| Scripts PostgreSQL y `playwright-public-e2e.mjs` | Retirar | Dependían del servidor, migraciones o persistencia PostgreSQL locales |

## Superficies protegidas

- `packages/engine/`: motor puro, pruebas de invariantes y simuladores locales.
- `packages/web/`: PWA, integración de contratos comunes y pruebas web.
- `assets/`: recursos de juego y siluetas cuadradas.
- `.github/workflows/deploy-pages.yml`: publicación estática independiente bajo `/boxio/`.
- `scripts/github-pages-*`, `scripts/pwa-e2e.mjs`, `scripts/check-assets.mjs` y artefactos `dist/web`: validación local del cliente.

## Grafo de referencias y paridad

La búsqueda previa confirmó que el cliente no importa `@boxio/server`, `packages/server` ni sus tipos. Los únicos consumidores del backend eran el workspace raíz, la publicación de contenedores, las comprobaciones PostgreSQL y el runner público de Playwright; todos se retiran juntos. Las modalidades local, máquina, privado y público se conservan mediante el motor y fixtures/mocks sintéticos de `packages/web/src/common-api-fixtures.ts`. No se usan datos reales, servidores, PostgreSQL remoto ni URLs públicas durante Apply.

## Resultado

La retirada queda limitada al código inventariado. No se elimina motor, web, Pages, assets ni infraestructura compartida, y no se crea backend, proxy, persistencia o despliegue sustituto.

## Auditoría final

- `npm test`: build retenido; engine 23/23 y web 37/37.
- `npm run check:assets`: 8 assets locales y 9 máscaras validados.
- `npm run test:github-pages:e2e`: artefacto, `/boxio/`, fallback, recarga y recursos PWA PASS; navegador sin requests externos.
- `npm run test:pwa:e2e`: Chromium localhost, juego offline 2–4 jugadores, siluetas, aristas inválidas y actualización segura PASS.
- `npm run test:retirement`: superficies retiradas/protegidas y metadatos PASS.
- No se ejecutaron `test:playwright:public`, scripts PostgreSQL remotos, servidores, DNS, despliegues, accesos a Drive u otros repositorios.
