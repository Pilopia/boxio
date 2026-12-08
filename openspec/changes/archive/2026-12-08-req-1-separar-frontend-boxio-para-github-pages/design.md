# Design

## Context

El repositorio ya dispone de un frontend `@boxio/web`, un workflow de GitHub Pages con base `/boxio/`, un flujo PWA y pruebas declaradas para build, navegador y PostgreSQL. El change se limita al artefacto local y a regresiones del prefijo; no autoriza migrar la API, cambiar el backend, consultar servicios externos ni desplegar. La propuesta y la especificación de este change definen el contrato observable.

## Goals / Non-Goals

**Goals:**

- Hacer verificable que el build produce una publicación estática autocontenida bajo `/boxio/`.
- Comprobar entrada directa, navegación, recarga, fallback, manifest, service worker y assets con un servidor local.
- Reutilizar los flujos actuales local, contra máquina y online simulado, con evidencia de navegador ejecutada por el executor configurado.
- Mantener explícita la protección del workflow de contenedores y el límite entre validación local y validación posterior al despliegue.

**Non-Goals:**

- Cambiar reglas del juego, UI funcional, protocolo online, API, backend, PostgreSQL o estrategia de hosting.
- Crear un nuevo servicio, dependencia, dominio, DNS, cuenta cloud o pipeline alternativo.
- Ejecutar `test:playwright:public`, probar producción, navegar sitios públicos o desplegar.
- Certificar instalación física, modo avión, Safari iPhone, Chrome Android o comportamiento real de GitHub Pages.

## Decisions

1. **Usar el workflow de Pages existente como fuente de configuración.** Se inspeccionará y conservará su `--base-href /boxio/`, la generación de `dist/web`, `404.html` y `.nojekyll`. Si una regresión local requiere ajuste, será mínimo y trazable al requisito del prefijo. No se crea un workflow paralelo.

2. **Validar el bundle con un servidor local bajo un subpath real.** La evidencia debe servir el contenido como `/boxio/`, no solo abrir archivos desde disco, para detectar referencias a `/`, fallos de recarga y errores de `ngsw.json` o manifest. El fallback se simula localmente con `404.html` y no representa una prueba del servidor público.

3. **Mantener separados build, navegador y simulador online.** El build inspecciona archivos y referencias; el executor configurado ejecuta los checks de navegador para navegación, PWA, juego local y ausencia de red; el servicio online se simula localmente para sala y reconexión. Ninguna capa se sustituye por una inspección textual cuando el comportamiento es observable en navegador.

4. **Tratar la condición de contenedores como guardia estática.** Se comprobará que el workflow legado conserva exactamente la comparación de repositorio y que un contexto sintético de Pilopia no habilita publicación. No se ejecutará el workflow ni se intentará publicar una imagen.

5. **Reutilizar los comandos declarados y excluir explícitamente el target público.** Las tareas deben seleccionar checks existentes y, cuando sea necesario, añadir únicamente una comprobación local sintética directamente relacionada con el contrato. No se inventan dependencias ni se reasigna al operador una prueba de navegador que puede ejecutar el executor configurado.

## Risks / Trade-offs

- **[Riesgo]** Un fallback local puede diferir del comportamiento real de GitHub Pages. → **Mitigación:** registrar el alcance como simulación local y dejar la validación posterior al despliegue fuera del cierre.
- **[Riesgo]** Un asset absoluto puede funcionar en raíz y fallar bajo `/boxio/`. → **Mitigación:** inspeccionar referencias generadas y ejecutar navegación/recarga servida con el prefijo.
- **[Riesgo]** El service worker puede conservar una versión anterior durante la prueba. → **Mitigación:** usar un perfil/contexto de navegador aislado por ejecución y registrar versión, caché y resultado; no forzar una actualización de una partida activa.
- **[Riesgo]** El flujo online simulado puede ocultar diferencias con producción. → **Mitigación:** limitar la afirmación al contrato local de sala/reconexión existente y no presentar evidencia sintética como evidencia productiva.

## Migration Plan

No hay migración de datos ni despliegue autorizado. En Apply, si las pruebas localizadas revelan una regresión, se corregirá solo el origen local necesario, se reconstruirá el artefacto y se repetirán los checks afectados. El rollback consiste en revertir ese cambio de código/configuración dentro del candidato; la condición de publicación de contenedores y el workflow de Pages no se sustituyen.

## Open Questions

No hay preguntas abiertas que cambien el contrato, el enfoque o el desglose de tareas. Las validaciones físicas y públicas posteriores están deliberadamente fuera del alcance y no bloquean este change.
