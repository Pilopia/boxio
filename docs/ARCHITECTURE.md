# BOXIO — Arquitectura objetivo y límites técnicos

**Estado:** elección tecnológica acordada a nivel de dirección, pendiente validar versiones concretas y detalles de operaciones en el diseño de cada entrega OpenSpec.

## 1. Objetivos de arquitectura

- Un motor de reglas consistente para todos los tableros y modalidades.
- Desarrollar y mantener una sola base de frontend web, reutilizable para PWA y eventual Android/iOS.
- Soportar turnos concurrentes online con estado autoritativo.
- Permitir máquina y local offline.
- Hosting independiente de proveedor; posibilidad de usar la infraestructura actual del propietario sin acoplarla como requisito.
- Escalar por evidencia, no por arquitectura especulativa.
- Favorecer desarrollo incremental con mini me, PRs revisables y pruebas deterministas.

## 2. Stack base

| Capa | Decisión propuesta/aprobada en conversación | Observación |
|---|---|---|
| UI | **Angular + TypeScript** | SPA/PWA; no se necesita crear de entrada frontend nativo |
| Tablero | **SVG** | Vértices, aristas, cuadrados, máscara de silueta, gestos/animaciones |
| Motor | **TypeScript puro, librería separada** | Funciones deterministas; sin dependencia del DOM ni de sockets |
| Backend local de este repositorio | **Ninguno** | El workspace y la operación del backend legado fueron retirados en el change `req-10-pilopia-retiro-definitivo-del-backend-le` |
| Contrato online externo | **Pilopia API + WebSocket** | El cliente conserva el contrato común; su operación y persistencia no pertenecen a este repositorio |
| Distribución | **PWA** | Caching controlado para local/máquina offline; online requiere conexión |
| Futuro móvil | **Capacitor** | Adaptación posterior Android/iOS, no entrega obligatoria del MVP |
| Repositorio | **Monorepo simple** | Separación UI, API, motor; toolchain a determinar con mínimo overhead |

Estas tecnologías fueron aceptadas como dirección; no derivar automáticamente ORM, framework de estado, sistema de colas, infraestructura de hosting, versión exacta de Node, biblioteca UI ni proveedor cloud.

## 3. Límites entre componentes

### Motor puro
Entrada: definición de tablero con conjunto de celdas cuadradas, estado inmutable o controlado, jugador y arista solicitada. Salida: resultado con legalidad, arista seleccionada, cuadrados nuevos, puntuaciones, turno siguiente y estado terminal. Debe ser determinista y serializable, sin IO de red, tiempo de reloj ni componentes de Angular.

### Frontend Angular
Responsable de renderizar y recoger intención, configurar partidas, mostrar turnos, puntuaciones y estados. Para local/máquina llama motor puro en el dispositivo; para online emite solicitud de movimiento y aplica estado confirmado por servidor. Puede optimizar respuesta visual sin convertir predicción de cliente en autoridad del juego.

### Backend local retirado
No existe un servidor Fastify, proxy, persistencia ni servicio adicional en este repositorio. La operación real del contrato online pertenece a Pilopia y se valida de forma independiente; este change no crea ni ejecuta un sustituto local.

### Persistencia online
No hay migraciones ni conexión PostgreSQL en el workspace retenido. La persistencia real, si corresponde al servicio online externo, queda fuera de este change y requiere su propia autorización.

## 4. Esquema lógico sugerido (no migraciones aprobadas)

Entidades conceptuales del contrato externo (no implementadas aquí):
- **BoardTemplate:** ID de silueta, versión, conjunto de celdas activas y tamaños predefinidos.
- **GameSession:** ID, modalidad, tablero inicial, estado, versión y resultado.
- **Participant:** ID opaco por partida, apodo, color, tipo humano/bot, estado de conectividad, incorporación, marcador.
- **EdgeClaim:** arista, jugador y secuencia de movimiento (o su representación compacta serializable).
- **CellOwnership:** celda, propietario, secuencia de cierre.
- **Invitation/JoinCredential:** código para encontrar sala y credencial privada de participante distinta para reconectar.

Un snapshot consistente del motor puede reducir necesidad de múltiples tablas; la estrategia exacta depende de operaciones, volumen, recuperación y pruebas. **No implementar simultáneamente snapshots/event sourcing/tablas duplicadas salvo justificación real.**

## 5. Destino del cliente web y estado local

El cliente web migrado conserva el contrato común de Pilopia para la integración futura/externa, pero las pruebas de este change no abren esos destinos. Sesión invitada, tickets temporales, snapshots y comandos se representan con fixtures sintéticos locales. El motor resuelve local y máquina en el dispositivo; los escenarios privado y público se comprueban mediante mocks del contrato. Este change no crea backend, persistencia, proxy ni despliegue.

## 5. Comunicación y coherencia

- Mensajes con identificador de sesión, participante autenticado mediante credencial opaca, ID de comando y versión/orden.
- El servidor serializa/resuelve movimientos concurrentes para la misma partida.
- Retornar al cliente rechazo explícito por movimiento inválido/versión obsoleta, sin aplicar mutación.
- Snapshot al unirse/reconectarse y secuencia de cambios para mantener clientes sincronizados.
- Probar doble clic, reconexión, concurrencia de cierre de último cuadro e intentos fuera de turno.
- La URL/código de invitación **no debe bastar** para suplantar identidad de participante existente.
- La autoridad online externa y su reconexión no se implementan ni se operan en este repositorio.
- Considerar expiración de 60 segundos con tiempo de servidor, no reloj cliente.
- Definir tratamiento tras reinicio del proceso y concurrencia multiinstancia solo si el alcance operativo lo requiere; no añadir infraestructura preventiva.

## 6. Tableros y máscaras

Se construye un tablero como conjunto de posiciones enteras (fila,columna) de **cuadrados** presentes. Cada cuadro aporta cuatro aristas canónicas, compartidas por celdas vecinas; la unión deduplica aristas. Las siluetas son conjuntos de cuadros, no polígonos arbitrarios. El motor debe validar coherencia de plantilla, IDs estables y rangos razonables. Una arista puede cerrar hasta dos cuadrados adyacentes.

Tablero clásico rectangular = producto cartesiano filas×columnas. Su configuración personalizada debe validar filas/columnas independientes y límites de dispositivo definidos por UX. Especiales = máscaras predefinidas escaladas/diseñadas cuidadosamente por tamaño, no transformaciones que generen cuadros parciales o aristas inválidas.

La representación visual SVG puede transformarse con zoom/pan sin cambiar topología ni IDs lógicos.

## 7. IA tradicional

Tres políticas fáciles de evaluar sobre el mismo motor: fácil (aleatoriedad y oportunidad ocasional), medio (captura inmediata + evita regalos obvios), difícil (cadenas/secuencias, estrategia adicional). Definir test de comportamiento reproducible con semillas y escenarios de tablero; evitar ML, inferencia remota o modelos generativos. Una silueta no debe tener un agente separado.

## 8. PWA y evolución a tiendas

MVP: PWA web instalable cuando el navegador lo permita; precache de shell y recursos suficientes para máquina/local offline; gestión de actualización que no corrompa partidas activas. Futuro: Capacitor empaqueta Angular para Android/iOS y requiere adaptación de APIs nativas, políticas, pruebas en dispositivo, firma, publicación y revisión de tiendas. **No se promete cero cambios ni aprobación automática**. Evitar acoplamientos a APIs web indisponibles dentro de WebView; interfaces desacopladas donde haya diferencias (audio, haptics/notificaciones, compartir, almacenamiento).

## 9. Seguridad y privacidad mínimas

Sin registro ni password en MVP, pero la identidad temporal necesita una credencial no adivinable para reconexión. Limitar intentos de códigos y operaciones; validar tamaño y contenido de apodos; escapar/renderizar texto seguro; no revelar secretos en URL/logs; canales online seguros en producción (HTTPS/WSS). Respetar principios de minimización de datos. Política legal y edades objetivo aún no definidas.

## 10. Observabilidad y fiabilidad

Registrar y medir la operación online pertenece al servicio externo y a una entrega autorizada posterior. En este repositorio solo se verifican errores del motor, contratos sintéticos y coherencia de la PWA. No se usan Redis, Kafka, Kubernetes, PostgreSQL remoto ni servicios de tiempo real durante esta validación.

## 11. Estructura posible del monorepo (ilustrativa)

```text
packages/
  web/          # Angular PWA retenida
  engine/       # Reglas puras TypeScript retenidas
openspec/
  config.yaml
docs/
```

La disposición definitiva debe adaptarse al tooling elegido por el agente mediante un change OpenSpec específico; **no crear proyectos vacíos porque esta guía lo muestre**.

## 12. Restricciones de desarrollo

El estado local de este repositorio es web + motor + Pages. No adelantar despliegue, infraestructura ni cuentas cloud. No rediseñar mini me. No reimplementar OpenSpec. No sobreoptimizar por cargas no medidas. Mantener independencia proveedor-hosting y un solo frontend reutilizable.
