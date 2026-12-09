# postgresql-test-safety Specification

## Purpose

Establece una ruta de pruebas PostgreSQL aislada, verificable y de mínimo privilegio para que migraciones, persistencia, CI y los agentes Apply/Verify nunca escriban accidentalmente en la base productiva.

## Requirements

### Requirement: Migrations and PostgreSQL integration tests use the existing mechanism

El comando documentado para una base de pruebas vacía SHALL aplicar todas las migraciones vigentes en orden mediante el mecanismo existente y después ejecutar las pruebas reales de persistencia y API. La ejecución SHALL devolver código cero cuando todas concluyan correctamente y no SHALL crear un segundo esquema ni duplicar SQL.

#### Scenario: Empty test database is prepared and exercised

- **DADO** un checkout limpio y una base `boxio_test` vacía con acceso de pruebas válido
- **CUANDO** se ejecuta el comando documentado de preparación y prueba
- **ENTONCES** las migraciones vigentes se aplican en orden, las pruebas PostgreSQL reales se ejecutan contra esa base y el comando termina con código cero

#### Scenario: Missing integration execution is visible as failure

- **DADO** que la conexión de integración PostgreSQL falta, falla o hace que la prueba sea omitida
- **CUANDO** se ejecuta la validación PostgreSQL documentada
- **ENTONCES** el comando falla con evidencia de la omisión o del error, en lugar de reportar una suite verde que no ejecutó integración

### Requirement: Pull request CI uses an ephemeral isolated PostgreSQL gate

La validación de pull request SHALL usar un servicio PostgreSQL efímero con el nombre lógico `boxio_test` y credenciales no productivas. SHALL ejecutar instalación limpia, build, pruebas existentes, migraciones y pruebas PostgreSQL antes de cualquier build o despliegue posterior; el check PostgreSQL SHALL ser obligatorio y cualquier fallo SHALL bloquear esas etapas.

#### Scenario: Pull request passes through the database gate

- **DADO** un pull request con el workflow de validación habilitado
- **CUANDO** CI ejecuta la instalación, build, migraciones y pruebas contra PostgreSQL efímero
- **ENTONCES** muestra un check obligatorio de pruebas PostgreSQL y solo permite continuar a build/despliegue posterior después de que todas las pruebas terminen correctamente

#### Scenario: Database failure blocks later stages

- **DADO** que una migración o prueba PostgreSQL falla, o que la integración es omitida
- **CUANDO** CI evalúa el workflow del pull request
- **ENTONCES** el check falla y no se ejecutan las etapas dependientes de build o despliegue

### Requirement: Apply and Verify use documented least-privilege server access

La documentación operativa de Apply y Verify SHALL indicar que usan la base de servidor `boxio_test`, separada de la instancia y base productivas, mediante acceso de mínimo privilegio configurado y comprobado para el rol de pruebas. SHALL distinguir la existencia de la base de la autorización efectiva y no SHALL revelar credenciales.

#### Scenario: Server access is confirmed rather than assumed

- **DADO** que Apply o Verify se ejecuta en el servidor
- **CUANDO** se prepara su entorno PostgreSQL
- **ENTONCES** se confirma que el rol puede conectarse y operar solo sobre `boxio_test`, y la documentación identifica explícitamente la separación de producción

#### Scenario: Production access is not accepted for Apply or Verify

- **DADO** que el entorno de Apply o Verify solo tiene una URL productiva o un rol sin acceso a `boxio_test`
- **CUANDO** se intenta ejecutar la validación PostgreSQL
- **ENTONCES** la validación falla antes de escribir y solicita la configuración segura requerida

### Requirement: PostgreSQL test safety preserves product scope

El cambio SHALL limitarse a configuración, documentación, migraciones necesarias, pruebas PostgreSQL y CI relacionada. No SHALL introducir otra base persistente, servicio, ORM o framework de migraciones; cambiar contratos de producción o funcionalidad del juego; usar producción para sembrar/limpiar; ejecutar pruebas físicas/manuales; ni desplegar por este issue.

#### Scenario: Product behavior remains unchanged

- **DADO** un checkout que incorpora la configuración de pruebas y el gate de CI
- **CUANDO** se ejecutan build, pruebas del juego y pruebas PostgreSQL
- **ENTONCES** no se modifica el contrato de producción ni la funcionalidad del juego, y CI usa únicamente la base efímera o de pruebas autorizada
