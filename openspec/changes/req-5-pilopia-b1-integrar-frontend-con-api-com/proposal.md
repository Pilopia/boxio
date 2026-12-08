# Proposal

## Why

El cliente Boxio ya conserva el motor local, la UI y las modalidades previstas, pero su integración online debe consumir la API común de Pilopia con una sesión temporal de invitado, sin depender del hostname legado ni convertir contratos de backend en lógica implícita del navegador. Este incremento acota la migración al cliente web y deja una base verificable para privado, público y reconexión sin desplegar ni crear backend.

## What Changes

- Reemplazar la selección de destino basada en hostname antiguo por `https://api.pilopia.com` para REST y `wss://api.pilopia.com` para WebSocket en producción, con destino local inyectable en pruebas y sin el puerto `8100`.
- Integrar en el cliente la autenticación invitada, tickets WebSocket, headers de participante/credencial, DTOs de snapshots y comandos de la API común.
- Cubrir salas privadas hasta cuatro participantes, entrada tardía, matchmaking público 1v1 y opción de máquina separada tras 60 segundos, conservando la autoridad del servidor y los modos locales existentes.
- Implementar reconexión REST idempotente por participante con rotación de credencial, ticket y socket por generación; no persistir ni registrar credenciales y no usar mensajes WebSocket `reconnect`.
- Seleccionar tableros mediante `{kind:"classic",rows,columns}` o `{kind:"silhouette",id,cells}` usando exactamente `assets/boards/silhouette-candidates.json`; conservar celdas `{id,row,column,edges}` y aristas `{id,a,b}`.
- Añadir fixtures y pruebas locales sintéticas para contratos REST, preflight, headers, sockets, selección de tableros, duplicidad, reconexión y degradación al modo local.
- Actualizar `docs/ARCHITECTURE.md` y `docs/DELIVERY.md` para documentar la API común como destino del cliente migrado.
- No crear backend, no consultar repositorios/Drive/DNS/sitios públicos, no desplegar y no ejecutar `test:playwright:public` en este incremento; las validaciones públicas o manuales posteriores al despliegue permanecen fuera de este change en `docs/PRODUCT.md`.

## Capabilities

### New Capabilities

- `frontend-common-api-guest-session`: integración del cliente web con la API común, sesión invitada, tickets WebSocket, salas privadas, matchmaking público, snapshots, reconexión y fixtures locales.

### Modified Capabilities

- Ninguna. Los contratos existentes `game-contracts`, `private-online-rooms`, `public-online-matchmaking`, `silhouette-boards` y `pwa-offline` permanecen como autoridad; este change especifica el adaptador de cliente que los consume.

## Impact

- Código limitado a `packages/web/src/app.ts` y `packages/web/src/backend-url.ts`, junto con sus pruebas/fixtures locales y la documentación de arquitectura/entrega solicitada.
- Impacta exclusivamente la integración HTTP/WebSocket del frontend y la selección serializable de tableros; no modifica el servidor, el motor local ni la infraestructura.
- Requiere mantener los contratos de identidad temporal, autoridad de servidor, eventos ordenados, comandos idempotentes y reconexión definidos por las capacidades online existentes.
- La evidencia de implementación deberá ser local y determinista, con datos sintéticos, sin afirmar disponibilidad real de `api.pilopia.com`.
