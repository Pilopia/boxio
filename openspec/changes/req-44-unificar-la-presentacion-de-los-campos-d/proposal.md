# Proposal

## Why

Los campos de texto y numéricos de «Prepara tu partida» y «Salas privadas online» no se perciben como parte de un mismo sistema visual: difieren en disposición, ancho, alineación, separación y tratamiento de tarjeta aunque exista una base CSS compartida. Esto aumenta la carga visual al configurar una partida o crear/entrar en una sala y debe corregirse ahora para que la experiencia mobile-first sea coherente, legible y verificable en los viewports del producto.

## What Changes

- Unificar la presentación visual de los campos de texto y número en la configuración local y en los formularios de crear y unirse a una sala privada.
- Definir y aplicar un patrón común para etiquetas, separación etiqueta-campo, altura, borde, radio, padding, tipografía, colores y estado de foco visible, permitiendo que los grupos de jugadores y las tarjetas de sala conserven su estructura propia.
- Mantener los controles distinguibles y operables con teclado, sin alterar nombres, validaciones, valores, navegación ni acciones existentes.
- Comprobar automáticamente con Playwright la configuración local y ambos formularios privados en 360×640, 768×1024 y 1280×800, incluyendo evidencia visual y ausencia de recorte o desbordamiento horizontal.
- Mantener sin cambios las reglas de juego, la autoridad del servidor, el protocolo online, la identidad temporal y los flujos funcionales de configuración y salas.
- Dejar la validación física en dispositivos reales como actividad posterior a un candidato desplegado; no presentarla como evidencia automatizada de este change.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad funcional nueva. -->

### Modified Capabilities

- `local-game-ux`: la configuración local debe presentar sus campos de forma coherente y accesible, con comprobaciones browser en los viewports acordados.
- `private-online-rooms`: los formularios de crear y unirse a salas privadas deben compartir el patrón visual de campos, conservar sus tarjetas y estructuras propias y demostrarlo mediante Playwright.

## Impact

- **Frontend web:** estilos y composición de los controles de formulario en las pantallas de configuración local y salas privadas; posible extracción o ajuste de tokens/selectores compartidos, sin introducir una biblioteca UI nueva.
- **Pruebas E2E/UI:** escenarios Playwright para configuración local, creación y unión a sala privada, estados de foco y viewports 360×640, 768×1024 y 1280×800, con capturas o artefactos visuales de ambos contextos.
- **Accesibilidad y responsive:** etiquetas asociadas a sus controles, foco visible, navegación por teclado y comprobación de overflow horizontal.
- **Sin impacto de contrato:** no cambia API, WebSocket, PostgreSQL, motor de juego, reglas de puntuación, protocolo online ni dependencias externas.
