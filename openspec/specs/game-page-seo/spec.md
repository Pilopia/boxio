# game-page-seo Specification

## Purpose
Definir los metadatos y el contenido estático mínimo que identifican Boxio ante buscadores antes de iniciar la aplicación.

## Requirements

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

### Requirement: Las opciones de juego conservan nombres accesibles y estabilidad visual
Los controles de modalidad SHALL exponer a tecnologías asistivas las etiquetas y descripciones visibles, y las imágenes iniciales SHALL declarar sus dimensiones intrínsecas.

#### Scenario: Inicio accesible
- **WHEN** se inspecciona el menú de Boxio con el árbol de accesibilidad
- **THEN** cada opción incluye su texto visible en el nombre accesible y las imágenes no desplazan el contenido durante la carga.
