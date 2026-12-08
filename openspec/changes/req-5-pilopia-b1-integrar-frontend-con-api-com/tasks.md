# Tasks

## 1. Contrato local y destinos

- [x] 1.1 Inventariar en `packages/web/src/app.ts` y `packages/web/src/backend-url.ts` los escritores/lectores de hostname, REST, WebSocket, almacenamiento y credenciales; verificar que el inventario no incluye backend ni archivos fuera del alcance autorizado.
- [x] 1.2 Fijar en `backend-url.ts` los destinos de producción `https://api.pilopia.com` y `wss://api.pilopia.com`, con inyección local sin `:8100`; verificar con pruebas de producción, hostname legado y destino de test.
- [x] 1.3 Añadir fixtures sintéticos para autenticación invitada, ticket, preflight y contratos de headers; verificar bodies, métodos, rutas y ausencia de solicitudes de red pública.
- [x] 1.4 Cargar `assets/boards/silhouette-candidates.json` en fixtures y comprobar las nueve máscaras, IDs y coordenadas exactas, además de las formas clásica/silueta y celdas/aristas canónicas.

## 2. Sesión invitada y salas privadas

- [x] 2.1 Integrar `POST /api/v1/auth/guest` y bearer en memoria sin persistencia ni logs; verificar respuesta, error sanitizado y ausencia de secretos en `localStorage`.
- [x] 2.2 Integrar creación, unión y unión por invitación de `/api/v1/games/boxio/rooms`, usando `snapshot.roomId`, headers propios y credencial separada del código; verificar flujo autorizado y rechazo de identidad ajena.
- [x] 2.3 Integrar snapshot, comando y lifecycle privado con DTOs/versiones/participante/credencial; verificar `ack`/`reject`, mismo `commandId`, entrada tardía hasta cuatro y espera tras cadena de turnos extra.

## 3. Matchmaking público y sockets

- [x] 3.1 Integrar búsqueda, consulta, cancelación, continuación y opción `/machine` bajo `/api/v1/games/boxio/public`; verificar búsqueda 1v1, carrera cancelación/emparejamiento y máquina separada tras 60 segundos.
- [x] 3.2 Integrar consulta de match, comandos y lifecycle públicos con snapshots y resultado autoritativos; verificar que no se crea tercero, no se duplica movimiento y se conservan invariantes del motor.
- [x] 3.3 Integrar ticket `POST /api/v1/auth/ws-ticket` y WebSocket por recurso con participante/credencial; verificar ticket nuevo por generación, upgrade simulado, eventos ordenados y descarte de socket obsoleto.

## 4. Reconexión y degradación

- [x] 4.1 Implementar operación lógica de reconexión REST privada/pública con UUID v4, bearer/credencial/body constantes y `Idempotency-Key`; verificar replay exacto, timeout, pérdida de respuesta y 503 dentro de 60 segundos.
- [x] 4.2 Rotar credencial solo ante 200, consultar snapshot vigente y abrir ticket/socket nuevo; verificar que snapshots históricos no retroceden versión y que 403/409 terminan sin nueva identidad ni nueva clave.
- [x] 4.3 Eliminar el camino de `type:reconnect` WebSocket y asociar callbacks a generaciones; verificar que cierres/eventos anteriores no mutan la sesión activa ni emiten comandos de otro participante.
- [x] 4.4 Mantener disponible el modo local ante 401, 403, 429, desconexión o indisponibilidad; verificar que no se simula partida online exitosa y que el error visible no contiene credenciales.

## 5. Documentación y verificación

- [x] 5.1 Actualizar `docs/ARCHITECTURE.md` y `docs/DELIVERY.md` con la API común como destino del cliente migrado, los límites de este change y la separación de validaciones posteriores en `docs/PRODUCT.md`; verificar diff documental sin promesa de backend/despliegue.
- [x] 5.2 Ejecutar las pruebas automatizadas locales con datos sintéticos y verificar destinos, DTOs, selección de tableros, headers/preflight, privado, público, WebSocket, reconexión, fallback y ausencia de rutas legadas.
- [x] 5.3 Ejecutar mediante el executor configurado los checks de navegador declarados aplicables al cliente (incluido el flujo PWA/local si corresponde) y conservar evidencia observable; no ejecutar `test:playwright:public`, no consultar la API pública y no realizar validación manual de despliegue en este change.
- [x] 5.4 Revisar que el diff final solo contenga el alcance autorizado, OpenSpec, pruebas/fixtures locales y documentación solicitada; verificar `openspec validate --strict` y preparar la evidencia para revisión humana/PR de este repositorio.
