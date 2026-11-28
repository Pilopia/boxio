# Tasks

## 1. Inventario y contrato visual

- [x] 1.1 Confirmar en `packages/web/src/app.ts` todos los consumidores de campos de configuración local y de crear/unirse a sala privada, y documentar los selectores que se conservarán o sustituirán; verificar que no se modifican rutas, API ni WebSocket.
- [x] 1.2 Definir el conjunto mínimo de tokens/clases compartidos para campos de texto y número, incluyendo etiqueta, separación, altura, borde, radio, padding, tipografía, color y `:focus-visible`; verificarlo contra los requisitos de `local-game-ux` y `private-online-rooms`.

## 2. Implementación de presentación

- [x] 2.1 Aplicar el patrón común a apodos y dimensiones de «Prepara tu partida», manteniendo las filas de jugadores, el selector de tablero y sus validaciones; verificar que los tests existentes de configuración local siguen pasando.
- [x] 2.2 Aplicar el mismo patrón a apodos, filas, columnas y código de invitación de las tarjetas «Crear una sala» y «Unirse a una sala», conservando tarjetas, divisor y mensajes; verificar que los flujos existentes de crear/unirse siguen enviando los mismos valores.
- [x] 2.3 Ajustar únicamente el layout responsive necesario para que campos, etiquetas y tarjetas queden dentro del panel en 360×640, 768×1024 y 1280×800; verificar ausencia de desbordamiento horizontal mediante métricas browser.
- [x] 2.4 Retirar reglas duplicadas o selectores de campo sin consumidores que hayan sido sustituidos por el patrón común, preservando cualquier regla usada por la pantalla pública; verificar el inventario de consumidores y la compilación web.

## 3. Validación browser y evidencia

- [x] 3.1 Extender el harness Playwright declarado para abrir la aplicación compilada, cubrir configuración local y formularios reales de crear y unirse a sala privada contra el servidor de prueba, y verificar etiquetas asociadas, navegación por teclado y foco visible.
- [x] 3.2 Ejecutar con el executor configurado `npm run test:playwright:public` en Chromium para 360×640, 768×1024 y 1280×800, registrando resultado observable, bounding boxes, `scrollWidth <= clientWidth` y capturas de configuración local y salas privadas.
- [x] 3.3 Ejecutar la regresión declarada apropiada (`npm run test:pwa:e2e` y las pruebas web existentes) después de retirar las reglas antiguas; verificar que no cambian modalidades, configuración, motor ni protocolo online.
- [x] 3.4 Revisar los artefactos visuales y el reporte browser como evidencia del change, separándolos de la validación física post-despliegue; verificar que no se afirma prueba en dispositivo real ni medición de campo.

### Evidencia de Apply

- Inventario: los consumidores afectados son los campos de `setup` y de las tarjetas `online-card`; se sustituyeron reglas de campo duplicadas por `.form-field`/`.form-control`. La pantalla `public` conserva su selector y composición propios.
- Verificación: `npm run test --workspace @boxio/web` (24 tests), `npm run test:playwright:public` (Chromium, 360×640, 768×1024 y 1280×800) y `npm run test:pwa:e2e` terminaron con exit code 0.
- Artefactos: `artifacts/req-44-fields/` contiene capturas de configuración local y de crear/unirse por viewport. La evidencia es browser headless; la validación en dispositivos físicos queda post-despliegue.
