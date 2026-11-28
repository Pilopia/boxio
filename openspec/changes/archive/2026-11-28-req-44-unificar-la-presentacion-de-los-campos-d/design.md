# Design

## Context

La plantilla y los estilos de las pantallas viven actualmente en el componente standalone `packages/web/src/app.ts`: la configuración local usa `.player-form`, `.board-choice` y reglas de etiqueta compactas, mientras que las salas privadas usan `.online-card`, `.field-label` y una regla de foco propia. Ambos grupos ya comparten parte de los tokens de `input`, pero su composición produce percepciones distintas. El harness browser existente está en `scripts/playwright-public-e2e.mjs`; el inventario entregado también declara `npm run test:playwright:public` y `npm run test:pwa:e2e` como comandos disponibles.

El alcance es de UI web. `packages/engine` y `packages/server` son consumidores de los flujos, no writers de presentación, y no deben cambiar: el navegador seguirá enviando los mismos valores y comandos a los endpoints privados existentes.

## Goals / Non-Goals

**Goals:**

- Establecer una fuente única de tokens CSS para campos de texto y número en configuración local y salas privadas.
- Mantener composiciones semánticas distintas: filas de jugadores, selección de tablero, tarjetas de crear/unirse y su divisor.
- Garantizar asociación de etiquetas, navegación por teclado, foco visible y comportamiento responsive en los tres viewports contractuales.
- Añadir una validación Playwright real de configuración local, creación y unión a sala privada, con capturas identificables de ambas pantallas.
- Mantener trazabilidad entre requisitos, selectores estables y evidencia de ausencia de overflow.

**Non-Goals:**

- Cambiar reglas del motor, puntuación, turnos, identidad, API, WebSocket, PostgreSQL o protocolo online.
- Introducir Angular Material, otra biblioteca de componentes, una dependencia de estilos o una abstracción de formulario nueva.
- Rediseñar tarjetas, colores de marca, grupos de jugadores o el flujo de navegación más allá de lo necesario para la coherencia de campos.
- Afirmar validación física en Android, iPhone o tablet; esa actividad queda post-despliegue.

## Decisions

### 1. Tokens compartidos en el estilo del componente

Se definirá un bloque de tokens/selectores base para campos (`min-height`, borde, radio, padding, tipografía, color, fondo y `:focus-visible`) y se aplicará mediante clases o selectores explícitos a los campos de ambas composiciones. La estructura de cada pantalla seguirá siendo local a su sección.

Se elige reutilizar el estilo inline existente del componente porque es la ubicación actual de los consumidores y evita una dependencia o sistema de diseño especulativo. Extraer un archivo global solo se hará si el build actual ya lo soporta sin modificar el contrato; no se presupone esa capacidad en la propuesta.

### 2. Semántica y layout independiente de los tokens

Los campos conservarán etiquetas visibles y asociaciones HTML verificables. Las filas horizontales de jugadores podrán seguir siendo grid y los campos de filas/columnas podrán seguir agrupados; las tarjetas privadas podrán seguir usando fondo celeste y padding propio. La uniformidad se limitará al control y a la relación etiqueta-campo, evitando forzar una única geometría de layout.

### 3. Foco y responsive como contrato observable

El estilo de foco se expresará con `:focus-visible`, sin eliminar el indicador nativo sin reemplazo. Las reglas responsive deberán permitir que el grid se apile o reduzca separaciones donde sea necesario, con `box-sizing` y límites de ancho que mantengan el contenido dentro del panel. La prueba comprobará `scrollWidth <= clientWidth`, bounding boxes dentro del viewport y foco visible, además de capturas.

### 4. E2E con flujo real y evidencia separada

Apply/Verify usará el ejecutor configurado para ejecutar el navegador Chromium disponible y el comando de Playwright declarado por el proyecto. La cobertura deberá abrir la aplicación compilada, seleccionar «Multijugador local» y «Sala privada», completar la configuración local y ejecutar formularios reales de crear y unirse mediante el servidor de prueba existente; no se sustituirá por inspección estática ni por una prueba unitaria de estilos.

La evidencia se organizará por pantalla y viewport, incluyendo al menos una captura de configuración local y una captura de los formularios privados, más aserciones de etiquetas, foco, tamaño y overflow. Las capturas no se tratarán como validación de dispositivo físico.

### 5. Inventario y retirada segura

El único comportamiento visual sustituido es la duplicación/inconsistencia de reglas de campo dentro de `packages/web/src/app.ts`. Apply deberá identificar las reglas antiguas que queden sin consumidores y retirarlas dentro del mismo change; no se eliminarán rutas, contratos ni estados online. Después de retirar duplicaciones se repetirá la prueba browser completa.

## Risks / Trade-offs

- [Risk] Un selector compartido puede afectar por accidente controles públicos o checkboxes → Mitigation: limitarlo a clases/tipos de campo de configuración y salas, y ejecutar regresión de navegación existente.
- [Risk] El layout de jugadores horizontales puede desbordar en 360×640 → Mitigation: conservar grid semántico pero permitir apilado o ajuste responsive y medir bounding boxes en Playwright.
- [Risk] El foco puede perder contraste sobre tarjetas celestes → Mitigation: probar `:focus-visible` con teclado y exigir un indicador independiente del color de fondo.
- [Risk] Las capturas pueden pasar aunque el flujo no sea real → Mitigation: el test debe crear y unirse a una sala contra el servidor de prueba y comprobar estados/mensajes observables; el executor reportará el resultado del comando declarado.
- [Risk] El harness actual prioriza público y puede no tener helpers privados → Mitigation: extender el harness existente o añadir el mínimo script de prueba dentro del tooling presente, sin inventar dependencias ni cambiar el protocolo.

## Migration Plan

1. En Apply, confirmar los selectores y consumidores actuales, implementar los tokens/clases y ajustar únicamente las composiciones afectadas.
2. Añadir la cobertura browser de local y privado a la ruta de pruebas declarada, incluyendo los tres viewports y artefactos visuales.
3. Ejecutar las pruebas relevantes con el Chromium configurado, revisar evidencia y retirar reglas visuales sustituidas que ya no tengan consumidores.
4. Repetir la cobertura después de la retirada y entregar el candidato para revisión humana; no desplegar ni migrar datos.

Rollback: revertir el commit del change restaura la plantilla y las reglas inline anteriores; no existe migración de datos ni cambio de API que requiera rollback coordinado.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el enfoque. La ubicación final de los tokens (clases nuevas en `app.ts` frente a una extracción al estilo existente) puede decidirse durante Apply según el build real, sin cambiar el comportamiento especificado.
