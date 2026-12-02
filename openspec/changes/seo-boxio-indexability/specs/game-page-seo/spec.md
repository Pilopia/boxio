## Purpose

Definir los metadatos y el contenido estático mínimo que identifican Boxio ante buscadores antes de iniciar la aplicación.

## ADDED Requirements

### Requirement: Boxio expone metadatos indexables
El HTML SHALL tener title, description, canonical `https://pilopia.com/boxio/`, robots index/follow, Open Graph, Twitter y VideoGame JSON-LD coherentes y únicos.

#### Scenario: Compilación de producción
- **WHEN** se inspecciona `dist/web/index.html`
- **THEN** existe metadata única, canonical exacto y JSON-LD parseable con nombre y descripción de Boxio.

### Requirement: El shell inicial describe el juego sin JavaScript
El HTML inicial SHALL ofrecer un heading, descripción y enlace a Pilopia accesibles sin JS, y Angular SHALL poder reemplazar o hidratar el contenido de juego sin duplicar controles interactivos.

#### Scenario: Rastreador sin JavaScript
- **WHEN** el documento se lee antes de iniciar Angular
- **THEN** presenta Boxio, una descripción textual y enlaces rastreables a catálogo y a la página de juego.
