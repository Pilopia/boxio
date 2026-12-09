# Design

## Context

El frontend Angular/PWA conserva un catálogo de recursos local y rutas de juego que no deben cambiar. La entrega toca presentación institucional y navegación voluntaria; no añade servidor, persistencia, APIs, integraciones de pago ni navegación automática. Véanse `proposal.md` y los deltas de `specs/` para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Centralizar el footer para Inicio, menú y resultados donde el shell actual lo permita, evitando duplicación de contenido.
- Mantener el logo canónico como recurso estático local y preservar el prefijo/base-href existente.
- Generar el año en tiempo de renderizado y mantener separados propiedad, apoyo institucional y crédito de desarrollo.
- Hacer los hrefs declarativos y pasivos: solo la activación explícita del usuario navega.
- Cubrir accesibilidad, responsive, ausencia de red externa y preservación de partida con pruebas automatizadas reales en Chromium.

**Non-Goals:**

- Cambiar el motor de reglas, turnos, puntuación, audios, almacenamiento, sesiones online o datos.
- Crear backend, proxy, llamadas a Pilopia/Silverman, pagos, publicidad, donaciones, cuentas o despliegue.
- Renombrar paquetes, claves de almacenamiento o recursos históricos por motivos de marca.
- Declarar completada la validación física en Android/iPhone antes de un candidato desplegado.

## Decisions

1. **Footer como presentación compartida del frontend.** Se ubicará en el punto común de composición del shell o mediante el mecanismo de composición ya existente, con variantes solo si Inicio, menú y resultados tienen contenedores distintos. Esto evita copiar enlaces y reduce divergencias. Una nueva librería de UI o framework sería desproporcionada.

2. **Logo como asset estático local exacto.** Se añadirá `pilopia-logo-dark.svg` sin optimización que cambie bytes, y se referenciará mediante la ruta de assets ya usada por el frontend. Se descarta cargarlo desde `pilopia.com` porque rompería offline, introduciría una solicitud externa y contradiría el requisito canónico.

3. **Enlaces HTML normales.** Privacidad, términos, inicio, apoyo y crédito serán anchors con hrefs fijos. No se usará `window.open`, redirección al cargar, prefetch ni cliente HTTP para esos destinos. Así la navegación sigue siendo voluntaria y fácilmente inspeccionable.

4. **Año calculado en presentación.** El texto de copyright se forma con el año actual del entorno de ejecución. No se almacenará en estado persistente ni se modificará el contrato del juego; el test fijará el reloj o comprobará el año actual de forma determinista.

5. **Pruebas por capas y evidencia separada.** Se añadirán comprobaciones estáticas/unitarias para contenido y hrefs, y un E2E con el Chromium configurado para Inicio, menú/resultados cuando sean accesibles, viewports móviles, foco, ausencia de requests externos y preservación de controles. No se simulará navegación pública ni se consultarán sitios reales.

6. **Retiro limitado de referencias visibles.** Se inventariarán los usos visibles de Beastie Studio dentro de los archivos autorizados y se retirarán solo los que el footer/metadatos reemplazan. Identificadores históricos de compatibilidad quedarán retenidos con una razón documentada si aparecen en el inventario.

## Risks / Trade-offs

- **[Riesgo]** Un footer global puede aumentar la altura del shell. → Mitigar con layout responsive, flujo normal fuera del tablero y evidencia a 360×640 durante partida activa.
- **[Riesgo]** Una optimización automática del SVG puede alterar el contenido canónico. → Verificar igualdad exacta antes y después del build; no pasar el archivo por un transformador que lo reescriba.
- **[Riesgo]** El componente común podría no existir en todas las pantallas. → Inventariar composición actual antes de aplicar y cubrir cada superficie observable sin crear rutas nuevas.
- **[Riesgo]** Cambiar metadatos puede afectar SEO/PWA. → Comparar el HTML/manifest/build antes y después y ejecutar los checks declarados de PWA/Pages sin abrir dominios públicos.
- **[Riesgo]** Un navegador podría precargar anchors o recursos. → Interceptar requests en E2E y afirmar que no hay requests a los dominios institucionales durante la carga o inspección.

## Migration Plan

La aplicación será compatible durante la actualización porque no cambia claves persistentes, paquetes ni contratos del juego. El plan de implementación deberá: inventariar superficies y referencias, añadir asset/footer/estilos, actualizar solo textos visibles y metadatos autorizados, ejecutar pruebas estáticas y E2E, y verificar build/PWA. El rollback consiste en revertir el commit candidato del Change; no requiere migración de datos ni operación externa.

## Open Questions

No quedan preguntas abiertas que cambien el contrato: los textos, hrefs, colores, alcance y SVG canónico están definidos por la solicitud. La validación física de dispositivos queda explícitamente pendiente y no bloquea las pruebas de navegador automatizables.
