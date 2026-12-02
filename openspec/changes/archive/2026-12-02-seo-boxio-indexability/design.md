## Context

La app Angular compila su shell en `dist/web/index.html` bajo `/boxio/`.

## Goals / Non-Goals

**Goals:** completar metadata y evitar una SPA vacía para rastreadores.

**Non-Goals:** modificar gameplay, API, URL, UX de juego o backend.

## Decisions

- Colocar una sección fallback dentro de `app-root`; Angular la sustituye al montar su árbol. Esto evita agregar un bloque visual permanente fuera de la UI.
- Validar canonical absoluto contra dominio Pilopia, no el GitHub Pages origin de preview.
- Extender el job existente de build/PR, que no ejecuta deploy para pull requests.

## Risks / Trade-offs

- Si Angular no sustituye el contenido de arranque, aparecería una descripción duplicada → verificar en browser smoke con JS y como HTML sin JS.
