# Proposal

## Why

El frontend todavía necesita una identidad corporativa y una navegación institucional de Pilopia coherentes con el juego, sin reabrir la identidad visual, las reglas ni las dependencias retiradas. Este cambio formaliza un footer compacto, accesible y localmente servido para que Inicio, menú y resultados comuniquen propiedad, colaboración y crédito de desarrollo sin introducir monetización, registro, donaciones ni navegación automática.

## What Changes

- Añadir un footer corporativo responsive con fondo `#1E1B18`, texto `#FFF8F4`, logo local canónico de Pilopia, firma «Juegos hechos con cariño.», propiedad, enlaces institucionales voluntarios y crédito separado de propiedad.
- Sustituir referencias visibles y metadatos históricos a Beastie Studio por Pilopia únicamente en el alcance frontend autorizado, conservando identificadores de almacenamiento, paquetes, rutas históricas compatibles y el funcionamiento existente.
- Incorporar exactamente el SVG canónico como `pilopia-logo-dark.svg` dentro del catálogo local, sin descargarlo del portal ni generar una marca alternativa.
- Mantener hrefs explícitos para inicio, apoyo, privacidad, términos y crédito; no abrir sitios externos automáticamente ni cargar sus recursos o APIs.
- Conservar SEO, PWA, prefijos de recursos, progreso local, controles móviles, foco visible, contraste y ausencia de solicitudes de pago durante partidas activas.
- Añadir pruebas locales funcionales, visuales y de navegador para hrefs, renderizado, responsive, accesibilidad, ausencia de navegación/red externa y preservación del juego.
- No añadir pagos, publicidad, donaciones integradas, cuentas, chat, rankings, tienda, backend, despliegue ni cambios en reglas, audios o datos.

## Capabilities

### New Capabilities

- `corporate-footer-navigation`: Footer corporativo Pilopia, navegación institucional voluntaria, crédito de desarrollo, accesibilidad y límites de integración externa.

### Modified Capabilities

- `game-page-seo`: Mantener y actualizar metadatos y enlaces rastreables de identidad Pilopia sin perder SEO ni el contenido del juego.
- `local-assets`: Servir el SVG canónico local de Pilopia junto con el catálogo existente sin dependencias externas.
- `pwa-offline`: Mantener shell, caché, prefijos de recursos y partidas locales sin solicitudes externas ni recargas disruptivas por el footer.
- `local-game-ux`: Mantener layout mobile-first, controles, progreso y reglas durante partidas, sin CTA superpuesto ni pérdida de espacio.

## Impact

- **Frontend:** `packages/web/src/app.ts`, estilos del cliente, plantillas/componentes y recursos estáticos locales del frontend Angular, según el inventario que confirme el diseño.
- **Contratos:** nuevos requisitos de presentación y navegación institucional; no se modifican contratos del motor, sesiones, almacenamiento ni APIs.
- **Assets:** nuevo SVG local exacto y referencias de build/cache bajo el prefijo existente del juego.
- **Pruebas:** checks unitarios/estáticos y E2E real con Chromium configurado; la validación física en Android/iPhone permanece como seguimiento posterior a un candidato desplegado.
- **Operación:** ningún servidor externo, consulta pública, DNS, Drive, otro repositorio o despliegue forma parte de este Change.
