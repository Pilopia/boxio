# Spec Delta

## REMOVED Requirements

### Requirement: Dedicated test connection targets the isolated database

**Reason**: La variable y la ruta de pruebas PostgreSQL descritas pertenecen al backend legado retirado y no deben mantener una falsa superficie de persistencia en el repositorio cliente.

**Migration**: Las validaciones de este change usan fixtures, mocks y localhost; no usan una base PostgreSQL remota ni datos reales.

#### Scenario: Test configuration names the isolated database [REMOVED]
- **DADO** la configuración del backend legado
- **CUANDO** se retira ese backend
- **ENTONCES** esta configuración deja de formar parte del repositorio y no se crea una conexión PostgreSQL para este change

### Requirement: Test connections are rejected before unsafe writes

**Reason**: Se retiran las operaciones de pruebas PostgreSQL exclusivas del backend legado.

**Migration**: No ejecutar scripts de base de datos dentro de este change; la infraestructura compartida queda fuera del procedimiento y cualquier operación futura requerirá un change autorizado independiente.

#### Scenario: Unsafe destination fails before mutation [REMOVED]
- **DADO** una operación PostgreSQL exclusiva del backend legado
- **CUANDO** se evalúa la retirada
- **ENTONCES** la operación se elimina y no se realiza ninguna conexión o escritura

### Requirement: Migrations and PostgreSQL integration tests use the existing mechanism

**Reason**: Las migraciones y pruebas de persistencia del backend legado se eliminan con su workspace.

**Migration**: Sustituir la cobertura de este incremento por pruebas locales del motor, web, Pages y simuladores comunes, sin crear un esquema alternativo.

#### Scenario: Empty test database is prepared and exercised [REMOVED]
- **DADO** un checkout del cliente sin workspace servidor
- **CUANDO** se ejecutan las validaciones de este change
- **ENTONCES** no se preparan migraciones ni se ejecutan pruebas PostgreSQL del backend legado

### Requirement: Pull request CI uses an ephemeral isolated PostgreSQL gate

**Reason**: El gate PostgreSQL está acoplado al backend legado y al workflow de contenedores que se retira.

**Migration**: Mantener solo los checks locales necesarios para el cliente, motor y Pages; no añadir una etapa de base de datos ni despliegue.

#### Scenario: Database failure blocks later stages [REMOVED]
- **DADO** el workflow de CI de este change
- **CUANDO** se determina su conjunto de etapas
- **ENTONCES** no contiene un gate PostgreSQL ni etapas de contenedor dependientes de él

### Requirement: Apply and Verify use documented least-privilege server access

**Reason**: Apply y Verify de este change no deben acceder a servidores ni a PostgreSQL.

**Migration**: La evidencia queda limitada a comandos locales y sintéticos; las operaciones reales permanecen independientes y no bloquean este incremento.

#### Scenario: Production access is not accepted for Apply or Verify [REMOVED]
- **DADO** una ejecución Apply o Verify de este change
- **CUANDO** se prepara su evidencia
- **ENTONCES** no se aceptan URLs de servidor ni acceso PostgreSQL porque la validación es local y sintética

### Requirement: PostgreSQL test safety preserves product scope

**Reason**: El alcance de seguridad PostgreSQL descrito era específico del backend legado que se retira.

**Migration**: La protección de datos reales, recursos compartidos y no despliegue se conserva en `legacy-backend-retirement`; cualquier futura persistencia se especificará en una capability autorizada separada.

#### Scenario: Product behavior remains unchanged [REMOVED]
- **DADO** el checkout con el backend legado retirado
- **CUANDO** se ejecutan las pruebas del motor, cliente y Pages
- **ENTONCES** se valida el comportamiento retenido sin crear persistencia PostgreSQL ni modificar contratos de juego
