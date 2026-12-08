# frontend-common-api-guest-session Specification

## Purpose

Define el contrato observable del cliente web Boxio con la API común de Pilopia, incluyendo sesión invitada, salas, matchmaking, WebSocket, reconexión segura y fixtures locales sin depender de servicios externos.

## Requirements

### Requirement: Production and test destinations are explicit

El cliente SHALL usar `https://api.pilopia.com` como único destino REST y `wss://api.pilopia.com` como destino WebSocket en producción. Las pruebas SHALL poder inyectar un destino local sin incluir el puerto `8100`; ningún build de producción SHALL conservar selección por hostname legado ni un destino API alternativo.

#### Scenario: Production destination is canonical
- **DADO** un build de producción
- **CUANDO** el cliente resuelve sus destinos REST y WebSocket
- **ENTONCES** usa únicamente `https://api.pilopia.com` y `wss://api.pilopia.com`, respectivamente

#### Scenario: Tests inject a port-free local destination
- **DADO** una prueba local con un destino API inyectado
- **CUANDO** se construyen las URLs REST y WebSocket
- **ENTONCES** se usa el destino inyectado sin añadir ni depender del puerto `8100`

### Requirement: Guest session and WebSocket tickets are ephemeral

El cliente SHALL autenticar invitado mediante `POST /api/v1/auth/guest` con `{turnstileToken?}` y consumir `{accessToken,expiresIn,guest,sessionId}`. SHALL usar el bearer en REST y solicitar `POST /api/v1/auth/ws-ticket` con `{resource}` para obtener `{ticket,expiresIn,resource}` en cada conexión o reconexión. No SHALL persistir `accessToken`, refresh ni credenciales de participación en `localStorage`, ni escribirlos en logs.

#### Scenario: Guest session is created from a synthetic mock
- **DADO** un mock local de autenticación invitada
- **CUANDO** el cliente inicia sesión
- **ENTONCES** envía el token Turnstile solo si está disponible, conserva la sesión en memoria y usa su bearer en una petición REST posterior

#### Scenario: A new ticket is requested per socket generation
- **DADO** una conexión WebSocket inicial o una reconexión
- **CUANDO** el cliente prepara el socket
- **ENTONCES** solicita un ticket nuevo para el recurso y no reutiliza el ticket de otra generación

### Requirement: Board selection uses the local canonical catalog

La selección SHALL serializar un tablero clásico como `{kind:"classic",rows,columns}` o una silueta como `{kind:"silhouette",id,cells:[{row,column}]}`. SHALL usar exactamente las nueve máscaras de `assets/boards/silhouette-candidates.json`, sin generar IDs adicionales. Los fixtures SHALL comprobar IDs y coordenadas; la representación enviada/recibida SHALL conservar celdas `{id,row,column,edges}` y aristas `{id,a,b}`.

#### Scenario: Catalog selection preserves exact masks
- **DADO** el catálogo `assets/boards/silhouette-candidates.json`
- **CUANDO** se selecciona cualquiera de sus variantes
- **ENTONCES** el request usa el ID existente y las coordenadas exactas de esa entrada, sin una máscara derivada o un ID nuevo

#### Scenario: Classic and silhouette shapes remain distinct
- **DADO** una configuración clásica y una configuración de silueta
- **CUANDO** se serializan para la API
- **ENTONCES** la primera usa `kind:"classic"`, la segunda `kind:"silhouette"`, y ambas conservan la topología canónica de celdas y aristas

### Requirement: Private room REST and snapshot contracts are consumed faithfully

Para el prefijo `/api/v1/games/boxio`, el cliente SHALL consumir creación, unión, unión por invitación, snapshot, comandos y lifecycle con los DTOs definidos: crear `{name,rows?,columns?,selection?}`; unir `{name,invitationCode}`; comando `{protocolVersion:1,commandId,participantId,credential,version,edgeId}`; lifecycle `{action,credential}` con `disconnect`, `reconnect` o `leave`. Tras crear o unir SHALL usar `snapshot.roomId` en rutas posteriores y enviar `Authorization`, `X-Boxio-Credential` y `X-Boxio-Participant-Id` al consultar snapshot.

#### Scenario: Create and join expose the own participant credential
- **DADO** un mock de sala privada
- **CUANDO** el invitado crea o se une por código
- **ENTONCES** el cliente muestra el estado autorizado y conserva en memoria únicamente su `roomId`, `participantId`, `reconnectCredential` y snapshot propios

#### Scenario: Private command carries the authoritative version
- **DADO** una sala privada activa y un snapshot con versión vigente
- **CUANDO** el cliente envía una arista
- **ENTONCES** usa el mismo `commandId` en reintentos, envía la versión/participante/credencial vigentes y no adjudica localmente score ni cuadrados

### Requirement: Private room lifecycle and late entry preserve game semantics

El cliente SHALL representar salas privadas de hasta cuatro jugadores, aceptar la entrada tardía solo cuando el servidor la autorice al terminar la cadena de turnos extra y mostrar snapshots con `protocolVersion:1,roomId,invitationCode,status,version,eventSequence,game?,participants`. Un `ack` o `reject` no SHALL duplicar comandos; el código de invitación SHALL permanecer separado de la credencial rotada.

#### Scenario: Third participant joins after an extra-turn chain
- **DADO** una partida privada activa con cupo y una cadena de turnos extra
- **CUANDO** el servidor confirma la entrada de un tercero
- **ENTONCES** el cliente conserva puntos/turno existentes, incorpora al nuevo participante con cero puntos en el punto autorizado y renderiza el snapshot confirmado

#### Scenario: Duplicate acknowledgement does not duplicate a move
- **DADO** un comando privado confirmado y un `ack` repetido
- **CUANDO** el cliente procesa ambos mensajes
- **ENTONCES** conserva una sola arista, una sola puntuación y una sola transición de versión

### Requirement: Public matchmaking is exactly one-versus-one

Para `/api/v1/games/boxio/public`, el cliente SHALL consumir `/search`, `/search/{searchId}`, `/cancel`, `/continue`, `/machine`, `/matches/{matchId}`, comandos y lifecycle con los DTOs de la API. SHALL representar `search` con `{searchId,participantId,status,version,createdAt,timedOut,matchId?}` y `match` con `{protocolVersion:1,matchId,status,version,eventSequence,game,participants,result?}`. SHALL limitar el modo público a dos jugadores y nunca representar la máquina como partida pública.

#### Scenario: Two guests open one public match
- **DADO** dos búsquedas sintéticas confirmadas por el mock
- **CUANDO** llega el emparejamiento
- **ENTONCES** ambas sesiones abren una única partida 1v1 y ninguna crea un tercer participante

#### Scenario: Machine option is separate after sixty seconds
- **DADO** una búsqueda sin rival con `timedOut` confirmado
- **CUANDO** el invitado elige máquina
- **ENTONCES** el cliente cancela/consume la búsqueda y abre un estado de máquina separado, sin insertar un bot en la búsqueda ni en una partida pública

### Requirement: WebSocket handshake uses only the temporary ticket

El cliente SHALL enviar el participante y la credencial de reconexión únicamente en la petición REST `POST /api/v1/auth/ws-ticket`, junto con el bearer de sesión y el recurso solicitado. El WebSocket privado o público SHALL abrirse usando solo el ticket temporal recién obtenido como valor del subprotocolo `Sec-WebSocket-Protocol`; no SHALL exigir cabeceras HTTP personalizadas ni incluir participante, credencial u otro secreto en la URL o en mensajes del socket. Los snapshots SHALL incluir la versión y secuencia autoritativas; los eventos fuera de orden, de otra generación o de otro participante SHALL descartarse sin mutar el estado visible.

#### Scenario: Ticket request carries participant credential and socket uses only ticket
- **DADO** una sala o match con participante, credencial de reconexión y sesión actuales
- **CUANDO** se abre el WebSocket
- **ENTONCES** `POST /api/v1/auth/ws-ticket` envía el bearer, recurso, participante y credencial mediante REST, y el handshake usa el ticket nuevo únicamente en `Sec-WebSocket-Protocol`, sin cabeceras HTTP personalizadas ni secretos en la URL

#### Scenario: Stale socket event is ignored
- **DADO** que existe un socket anterior descartado y uno nuevo activo
- **CUANDO** llega un evento o cierre del socket anterior
- **ENTONCES** el cliente no retrocede versión, no cambia de participante y no altera el snapshot activo

### Requirement: Reconnection is REST-only, idempotent, and credential-rotating

La reconexión SHALL ejecutarse exclusivamente mediante `POST lifecycle` con `action:reconnect`, bearer e `Idempotency-Key` UUID v4; no SHALL enviar `type:reconnect` por WebSocket. Durante una operación lógica conservará en memoria la misma clave, bearer, recurso, participante, credencial anterior y body, reintentando idénticamente hasta 60 segundos desde el commit ante timeout, pérdida de respuesta o 503. Solo una respuesta 200 `{participantId,reconnectCredential,snapshot}` sustituirá la credencial; después descartará la generación anterior, solicitará ticket nuevo y abrirá socket nuevo.

#### Scenario: Replay returns the same successful reconnection
- **DADO** un intento de reconexión con timeout y una respuesta replay exacta posterior
- **CUANDO** el cliente reintenta dentro de la ventana
- **ENTONCES** reutiliza el mismo UUID v4, bearer anterior, recurso, participante y body, y rota la credencial solo al recibir 200

#### Scenario: Invalid or terminal reconnection stops safely
- **DADO** una respuesta `403 invalid-credential` o `409 terminal`
- **CUANDO** finaliza el intento de reconexión
- **ENTONCES** informa pérdida de reconexión, no crea otra identidad, no cambia la clave y no insiste con otro intento lógico

### Requirement: Snapshot recovery cannot move state backwards

Tras una reconexión o un replay histórico, el cliente SHALL consultar el snapshot vigente con `Authorization`, `X-Boxio-Participant-Id` y `X-Boxio-Credential`, y SHALL aplicar solo una versión no inferior a la confirmada. SHALL descartar comandos/eventos de otro participante y conservar el mismo `commandId` para reintentos de jugadas.

#### Scenario: Historical replay is followed by current snapshot
- **DADO** que el replay devuelve un snapshot histórico con una credencial nueva
- **CUANDO** el cliente recupera el snapshot vigente
- **ENTONCES** aplica la versión vigente sin retroceder tablero, marcador, turno ni secuencia

#### Scenario: Confirmed move is not replayed
- **DADO** un timeout posterior a un comando ya confirmado
- **CUANDO** el cliente reintenta la operación
- **ENTONCES** usa el mismo `commandId` y representa una sola jugada aunque reciba `ack` duplicado

### Requirement: Local fallback remains truthful and credential-safe

Ante 401, 403, 429, desconexión o indisponibilidad de API, el cliente SHALL mostrar el estado real, no simular una partida exitosa y mantener disponible el modo local con el motor existente. Los errores SHALL omitir tokens, refresh, credenciales e información sensible.

#### Scenario: API failure does not block local play
- **DADO** un mock que responde indisponibilidad o un error 401/403/429
- **CUANDO** el usuario elige jugar localmente
- **ENTONCES** la partida local funciona sin llamadas API/WebSocket y la UI no afirma que una sesión online haya sido creada

#### Scenario: Credential material is absent from logs and storage
- **DADO** una sesión invitada, una reconexión y un error de red
- **CUANDO** se inspeccionan logs y `localStorage`
- **ENTONCES** no aparecen access tokens, refresh tokens ni credenciales de participante

### Requirement: All contract validation is local and synthetic

Los fixtures de este repositorio SHALL simular completamente autenticación, salas privadas, matchmaking público, entrada tardía, reconexión, preflight, headers y WebSocket. SHALL comprobar que no se invocan rutas del backend legado ni la API pública y no SHALL exigir backend disponible, despliegue, DNS, otros repositorios, Drive o `test:playwright:public`.

#### Scenario: Local mock covers private and public contracts
- **DADO** un entorno de pruebas sin servicios externos
- **CUANDO** se ejecutan los contratos de invitado, sala, búsqueda, socket y reconexión
- **ENTONCES** todos se resuelven con fixtures sintéticos y se verifican headers/preflight sin red pública

#### Scenario: Legacy routes are never called
- **DADO** un flujo completo de cliente online simulado
- **CUANDO** se inspeccionan las solicitudes emitidas
- **ENTONCES** solo aparecen los prefijos `/api/v1/auth`, `/api/v1/games/boxio` y sus recursos definidos, nunca rutas del backend legado

### Requirement: Architecture and delivery documentation identify the migrated target

La entrega SHALL actualizar `docs/ARCHITECTURE.md` y `docs/DELIVERY.md` para identificar la API común como destino del cliente migrado, conservar la separación entre motor/UI/API y declarar que las validaciones públicas o manuales posteriores al despliegue quedan en `docs/PRODUCT.md` fuera de este incremento.

#### Scenario: Documentation records the scope boundary
- **DADO** el conjunto documental de la entrega
- **CUANDO** se revisan arquitectura y delivery
- **ENTONCES** describen `api.pilopia.com` como destino del cliente, no prometen backend nuevo ni despliegue, y remiten validaciones posteriores a `docs/PRODUCT.md`
