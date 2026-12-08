# Design

## Context

El cliente actual concentra la experiencia web en `packages/web/src/app.ts` y resuelve destinos en `packages/web/src/backend-url.ts`. El repositorio ya tiene contratos OpenSpec separados para motor, siluetas, salas privadas, matchmaking público y PWA; este change solo añade el adaptador de cliente para consumirlos. La API real no se consultará durante desarrollo ni pruebas: todos los flujos online se probarán con dobles sintéticos locales.

## Goals / Non-Goals

**Goals:**

- Mantener una única resolución explícita de REST/WebSocket, con producción fija y destino de test inyectable.
- Encapsular sesión invitada, ticket por generación, headers de credencial, snapshots, comandos y lifecycle sin hacer autoritativo al navegador.
- Compartir una máquina de estados de conexión para privado y público, con una sola operación lógica de reconexión por participante.
- Mantener en memoria secretos temporales y filtrar errores/logs antes de exponerlos a la UI o fixtures.
- Asegurar que los mocks verifican métodos, rutas, bodies, headers, preflight, secuencia, duplicidad y rotación sin servidor real.

**Non-Goals:**

- Crear o modificar backend, PostgreSQL, infraestructura, DNS, proxy de producción o contrato público de la API.
- Cambiar el motor, las reglas GAME-01..10, la UI visual, los límites de jugadores o el catálogo de siluetas.
- Añadir cuentas, refresh tokens persistentes, chat, ranking, telemetría, servicio de estado global o dependencia externa.
- Ejecutar despliegue, validación pública, prueba física o `test:playwright:public`.

## Decisions

### 1. Destino aislado en `backend-url.ts`

Se conservará un único punto de resolución para API y socket. Producción devolverá constantes `https://api.pilopia.com` y `wss://api.pilopia.com`; pruebas podrán suministrar un origen local mediante la configuración ya disponible del paquete, normalizándolo sin añadir `:8100`. Se rechaza seguir derivando el destino de varios hostnames porque produciría builds ambiguos y conservaría la ruta legada.

### 2. Adaptador de protocolo en el cliente existente

La integración se añadirá dentro del límite autorizado (`app.ts` y `backend-url.ts`), reutilizando los clientes/estado ya presentes en lugar de crear otro paquete o servidor. Las operaciones REST serán pequeñas funciones de protocolo que aceptan el bearer y devuelven DTOs validados; la vista solo aplicará snapshots confirmados. WebSocket se abrirá después de obtener ticket y se identificará por una generación monotónica.

### 3. Credenciales temporales separadas

El bearer de sesión, el código de invitación, la credencial de reconexión y el ticket serán campos distintos en memoria. La petición REST `POST /api/v1/auth/ws-ticket` construirá sus headers y body con el bearer, recurso, identificador de participante y credencial de reconexión actuales; los headers de snapshot/comando/lifecycle también se construirán desde el participante actual. Como la API WebSocket del navegador no permite cabeceras HTTP personalizadas, la apertura del socket enviará únicamente el ticket temporal mediante `Sec-WebSocket-Protocol`. Ningún participante, credencial, bearer u otro secreto se serializará en la URL, `localStorage` ni mensajes de diagnóstico. La alternativa de guardar una sesión para simplificar recargas se descarta por el requisito de no persistencia.

### 4. Reconexión como operación idempotente REST

Cada reconexión creará una sola operación lógica con UUID v4, conservará el request completo y reintentará exactamente ese request dentro de la ventana de 60 segundos. Una respuesta exitosa rota la credencial y cancela la generación anterior antes de solicitar ticket nuevo y abrir socket nuevo. `403`, `409` y errores fuera de la política terminan el intento; `503` y pérdida de respuesta permiten replay idéntico. No se implementará un mensaje WebSocket de reconexión.

### 5. Fixtures deterministas como frontera de integración

Los tests usarán mocks locales de `fetch`, WebSocket y almacenamiento para capturar rutas, bodies, headers y generaciones. Los fixtures cubrirán una sala privada, dos búsquedas públicas, timeout de máquina, snapshots históricos/vigentes, `ack`/`reject`, preflight y fallos HTTP. Las pruebas no harán navegación pública ni requieren disponibilidad de la API.

### 6. Catálogo local como fuente única de selección

El cliente leerá `assets/boards/silhouette-candidates.json` y transformará solo sus nueve entradas a la forma de selección de la API. La transformación conservará coordenadas y la representación canónica de celdas/aristas; no habrá heurística para fabricar siluetas ni IDs alternativos. Las configuraciones clásicas seguirán siendo dimensiones independientes.

### 7. Compatibilidad con modo local

La ruta local continuará llamando al motor del dispositivo y no pasará por el adaptador online. Un fallo o estado no autorizado de API se representará como estado online fallido y dejará disponible la selección local; no se convertirán silenciosamente errores de red en una victoria o una partida remota ficticia.

## Risks / Trade-offs

- **[Contrato API cambia después de este diseño]** → mantener DTOs explícitos y fixtures con los nombres exactos; cualquier cambio de contrato requiere otro change o actualización aprobada.
- **[Un evento viejo llega tras reconexión]** → asociar callbacks a generación y aceptar snapshots solo por versión/secuencia vigente.
- **[Reintento de comando produce doble movimiento]** → conservar `commandId` y aplicar una transición de UI solo al snapshot/ack autoritativo.
- **[La UI existente tiene rutas mezcladas]** → inventariar escritores/lectores antes de editar y retirar únicamente la selección de hostname sustituida dentro de estos dos archivos.
- **[El mock oculta un problema de integración real]** → comprobar método, path, headers, body, orden y ausencia de llamadas externas; la disponibilidad pública queda explícitamente fuera de la evidencia.
- **[La sesión se pierde al recargar]** → es una consecuencia intencional de no persistir credenciales; la recuperación soportada es lifecycle REST dentro de la ventana autorizada.

## Migration Plan

1. Añadir primero fixtures y comprobaciones de destino/protocolo para fijar el contrato observable.
2. Migrar la resolución de destinos y el flujo de invitado/ticket dentro de los dos archivos autorizados.
3. Conectar privado, público, snapshots, comandos y lifecycle al adaptador; retirar el selector de hostname legado en el mismo cambio.
4. Añadir reconexión por generaciones, fallback local y filtros de secretos.
5. Actualizar arquitectura/entrega, ejecutar los checks locales declarados y conservar evidencia sintética; no hay paso de despliegue ni rollback externo en este change. El rollback de código será el revert humano del PR si la revisión lo requiere.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose: cualquier detalle de naming interno puede resolverse durante Apply sin alterar los DTOs, rutas, límites ni escenarios de esta propuesta.
