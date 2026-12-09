# Spec Delta

## ADDED Requirements

### Requirement: El shell institucional conserva SEO y enlaces de Pilopia

El shell inicial SHALL conservar el SEO y PWA existentes, identificar a Boxio bajo Pilopia y exponer enlaces institucionales rastreables sin abrirlos ni solicitar recursos externos durante la carga.

#### Scenario: Shell inicial conserva metadatos

- **WHEN** se inspecciona el HTML inicial sin iniciar Angular
- **THEN** se conservan title, description, canonical, robots, Open Graph, Twitter y JSON-LD existentes, con referencias visibles históricas actualizadas a Pilopia cuando corresponda

#### Scenario: Enlaces institucionales no ejecutan navegación en carga

- **WHEN** un navegador carga el shell inicial
- **THEN** los hrefs institucionales están disponibles como navegación voluntaria y no se abren ni hacen solicitudes por sí solos
