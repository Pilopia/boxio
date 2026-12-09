# Spec Delta

## ADDED Requirements

### Requirement: El logo Pilopia se sirve desde el catálogo local

El catálogo de assets SHALL incluir `pilopia-logo-dark.svg` con el contenido canónico exacto, resolverlo offline desde el frontend y no depender del portal Pilopia, CDN, credenciales o recursos generados fuera del repositorio.

#### Scenario: Build offline resuelve el logo

- **WHEN** se ejecuta el build sin conectividad externa
- **THEN** el footer obtiene el logo desde `pilopia-logo-dark.svg` y no intenta descargarlo

#### Scenario: Contenido canónico no se sustituye

- **WHEN** se inspecciona el archivo local
- **THEN** coincide exactamente con el SVG canónico entregado en la solicitud
