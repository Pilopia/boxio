# Spec Delta

## REMOVED Requirements

### Requirement: D0 workspace structure

**Reason**: La estructura inicial que exigía un workspace de servidor queda sustituida por la estructura posterior a la retirada del backend legado.

**Migration**: Mantener el workspace web y el motor como superficies compilables, y retirar únicamente el workspace servidor y sus dependencias exclusivas según `legacy-backend-retirement`.

#### Scenario: Clean checkout builds all workspaces [REMOVED]
- **WHEN** se instala la versión fijada de las dependencias en un checkout limpio y se ejecuta el comando documentado de build
- **THEN** los tres workspaces compilan sin red adicional, credenciales ni servicios externos

#### Scenario: Clean checkout builds all workspaces [REMOVED]
- **WHEN** se instala la versión fijada de las dependencias en un checkout limpio y se ejecuta el comando documentado de build
- **THEN** los tres workspaces compilan sin red adicional, credenciales ni servicios externos

#### Scenario: No unapproved service is required [REMOVED]
- **WHEN** se ejecutan los comandos documentados de instalación, build y test
- **THEN** no se inicia, despliega ni requiere hosting, backend desplegado, base de datos, cola u otro servicio externo

## ADDED Requirements

### Requirement: Retained workspace structure

El repositorio SHALL proporcionar un workspace de aplicación PWA web y una librería TypeScript reutilizable para el motor, con fronteras de paquete explícitas y sin workspace de servidor ni servicio adicional.

#### Scenario: Clean checkout builds the retained workspaces
- **WHEN** se instala la versión fijada de las dependencias en un checkout limpio y se ejecuta el comando documentado de build
- **THEN** el workspace web y el motor compilan sin red adicional, credenciales ni servicios externos

#### Scenario: No unapproved service is required after retirement
- **WHEN** se ejecutan los comandos documentados de instalación, build y test
- **THEN** no se inicia, despliega ni requiere hosting, backend desplegado, base de datos, cola u otro servicio externo
