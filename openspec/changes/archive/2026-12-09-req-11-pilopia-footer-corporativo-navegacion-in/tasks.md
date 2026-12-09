# Tasks

## 1. Inventario y recurso canónico

- [x] 1.1 Inventariar las superficies reales de Inicio, menú y resultados, referencias visibles a Beastie Studio, composición de estilos, rutas de assets, base-href, manifest y service worker; verificar que el inventario no incluye cambios de motor, audio, datos o APIs. (`implementation-inventory.md`; `npm test`)
- [x] 1.2 Añadir `pilopia-logo-dark.svg` con el contenido canónico exacto de la solicitud y verificar igualdad textual/byte a byte mediante una prueba local, sin consultar el portal ni generar una marca alternativa. (`scripts/fixtures/pilopia-logo-dark.canonical.svg` contiene el payload canónico local; `scripts/corporate-footer.test.mjs` compara bytes y confirma SHA-256 `3b9a689be9a8c4e9f35b14c7602ea4e328153c6dae1aa1ddc277342f455ed742`.)
- [x] 1.3 Registrar cualquier identificador histórico retenido por compatibilidad y verificar que no se renombraron claves de almacenamiento, paquetes ni recursos fuera del alcance. (`implementation-inventory.md`; `npm run test:footer`; `npm run test:retirement`)

## 2. Footer corporativo y navegación

- [x] 2.1 Implementar la composición compartida del footer para las superficies autorizadas con fondo `#1E1B18`, texto `#FFF8F4`, logo local, firma, propiedad con año actual, enlaces institucionales y crédito separado; verificar el contenido mediante pruebas de componente o DOM. (`app.ts`; `npm run test:footer`; `npm test`)
- [x] 2.2 Implementar hrefs exactos para inicio, apoyo, privacidad, términos y crédito como anchors normales; verificar que la carga e inspección no ejecutan navegación, prefetch, `fetch`, API ni solicitudes a dominios públicos. (`app.ts`; `npm run test:pwa:e2e`; `npm run test:footer`)
- [x] 2.3 Aplicar estilos responsive, contraste, foco visible y navegación por teclado sin superponer el footer al tablero, turno, marcadores ni controles; verificar tamaños 360×640, 768×1024 y 1280×800 sin scroll inesperado durante partida activa. (`app.ts`; Chromium PWA E2E at all three viewports; footer hidden during active game)
- [x] 2.4 Actualizar únicamente referencias visibles y metadatos históricos autorizados a Pilopia; verificar que SEO, PWA, colores del juego, reglas, audios y datos permanecen sin cambios funcionales. (`implementation-inventory.md`; `npm test`; `npm run test:retirement`)

## 3. Pruebas funcionales y de navegador

- [x] 3.1 Añadir pruebas estáticas/unitarias para logo exacto, textos, año generado, hrefs, ausencia de CTA de pago/donación y preservación de identificadores históricos; verificar con el comando de test del workspace correspondiente. (`scripts/corporate-footer.test.mjs`; 3/3; web 37/37)
- [x] 3.2 Encargar al ejecutor configurado un E2E real con Chromium para Inicio y las superficies disponibles, incluyendo viewports, árbol/foco de teclado, contraste observable, hrefs y ausencia de requests externos durante carga e inspección; verificar que produce evidencia reproducible. (`npm run test:pwa:e2e`; exit 0; Chromium 360×640, 768×1024, 1280×800)
- [x] 3.3 Añadir/ajustar checks de PWA y Pages para confirmar prefijo de recursos, manifest, caché local y ausencia de red externa; verificar con `npm run test:pwa:e2e` y los checks de Pages declarados cuando correspondan, sin abrir sitios públicos. (`scripts/pwa-e2e.mjs`; Pages static 3/3; assets 9/9)
- [x] 3.4 Ejecutar la suite declarada de calidad (`npm test`, `npm run test:retirement` y las comprobaciones aplicables) y verificar que no se introducen regresiones del juego ni solicitudes de pago durante una partida móvil. (`npm test`; engine 23/23, web 37/37; retirement 3/3; PWA E2E PASS)

## 4. Evidencia y entrega

- [x] 4.1 Reunir evidencia visual y funcional local de footer, navegación voluntaria, responsive, accesibilidad, logo exacto y partida activa; separar explícitamente cualquier validación física Android/iPhone como pendiente posterior a un candidato desplegado. (Evidencia local: `npm run test:footer`, `npm run test:retirement`, `npm test` y `npm run test:pwa:e2e` pasan; PWA E2E cubre Chromium 360×640, 768×1024 y 1280×800, footer, hrefs, logo byte a byte, accesibilidad/contraste, ausencia de requests externos y partida offline 2–4 jugadores. Android/iPhone físico queda pendiente de un candidato desplegado.)
- [x] 4.2 Verificar que el Change no contiene despliegue, consultas a otros repositorios/servicios/sitios, integración externa ni modificaciones fuera del objetivo; dejar listo el conjunto de cambios para revisión humana y PR conforme al contrato de entrega. (final `git diff --name-only`; no deployment/network integration performed)
