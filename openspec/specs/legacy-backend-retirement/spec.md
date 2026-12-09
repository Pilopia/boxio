# legacy-backend-retirement Specification

## Purpose

Define el retiro local, condicionado y reversible del backend legado de Boxio, preservando el cliente web, el motor, Pages y las cuatro modalidades mediante validaciones sintéticas sin tocar operaciones ni datos reales.

## Requirements

### Requirement: Legacy backend inventory is explicit and bounded

El change SHALL inventariar antes de retirar las rutas y referencias exclusivas del backend legado, incluyendo `packages/server`, `ops/bootstrap/api`, Dockerfiles, compose, scripts y migraciones PostgreSQL legados, workflow `container-release`, workspaces, dependencias, lockfile y scripts relacionados. SHALL distinguir código exclusivo del backend de recursos compartidos, `packages/engine` y `packages/web`.

#### Scenario: Inventory identifies retirement candidates and protected areas

- **DADO** que se prepara la retirada local del backend legado
- **CUANDO** se revisan archivos, referencias, workspaces y scripts del repositorio
- **ENTONCES** el inventario enumera los candidatos anteriores y marca explícitamente `packages/engine`, `packages/web`, Pages y la infraestructura compartida como protegidos

### Requirement: Retirement is blocked by missing parity or dependencies

La retirada SHALL conservar el backend y no eliminar funcionalidad cuando falte paridad funcional local o exista cualquier referencia remanente necesaria, incluida una dependencia del cliente hacia rutas antiguas. Solo podrá continuar cuando el inventario y las pruebas demuestren que esas dependencias no existen.

#### Scenario: Legacy dependency preserves the backend

- **DADO** que el cliente todavía importa una ruta, tipo o contrato exclusivo del backend legado
- **CUANDO** se evalúa el inventario de retirada
- **ENTONCES** se conserva el backend y se informa la dependencia sin eliminar funcionalidad

#### Scenario: Demonstrated parity permits bounded retirement

- **DADO** que las modalidades local, máquina, privado y público tienen paridad funcional demostrada con fixtures y mocks
- **CUANDO** no se encuentran dependencias remanentes del backend legado
- **ENTONCES** la retirada puede limitarse al código exclusivo inventariado

### Requirement: Client and engine remain buildable without the server workspace

Después de la retirada, el repositorio SHALL compilar y probar `packages/engine` y `packages/web` sin workspace servidor, y SHALL conservar disponibles local, máquina, privado y público usando mocks comunes y fixtures sintéticos.

#### Scenario: Four modes build without server workspace

- **DADO** un checkout sin workspace servidor y con fixtures de todas las modalidades
- **CUANDO** se ejecuta el build y las pruebas locales declaradas
- **ENTONCES** compilan el motor y el cliente, y los cuatro flujos funcionan sin iniciar el backend legado

### Requirement: Pages publication and shared infrastructure are preserved

La retirada SHALL conservar el build y las pruebas de GitHub Pages, sus rutas y recursos PWA, y SHALL excluir del retiro la configuración de infraestructura compartida. No SHALL crear un reemplazo de contenedor, proxy, backend, base de datos o despliegue.

#### Scenario: Pages remains independently verifiable

- **DADO** el repositorio sin el backend legado
- **CUANDO** se inspecciona y prueba el artefacto de Pages localmente
- **ENTONCES** se conservan el build bajo `/boxio/`, los recursos PWA y las comprobaciones de navegación sin depender del workflow de contenedores

### Requirement: Operational retirement procedure is documented but not executed

La documentación SHALL describir backup y rollback, identificar que la infraestructura compartida queda fuera del retiro y declarar que el procedimiento no se ejecuta en un servidor. Las operaciones reales y las validaciones públicas posteriores al despliegue SHALL permanecer independientes y fuera de este change.

#### Scenario: Backup and rollback stay procedural

- **DADO** que se prepara la documentación de retirada
- **CUANDO** se revisan `docs/ARCHITECTURE.md` y `docs/DELIVERY.md`
- **ENTONCES** contienen límites locales, backup y rollback, sin ejecutar comandos contra servidores ni afirmar validación pública

### Requirement: Validation is synthetic, local, and navigation-safe

Las validaciones SHALL usar datos sintéticos, mocks y E2E en localhost. SHALL excluir datos reales, recursos compartidos, `test:playwright:public`, scripts de base de datos remota, URLs públicas, otros repositorios, Drive, servidores, DNS y despliegues. Los enlaces de navegación SHALL validarse inspeccionando sus valores `href` sin abrir sus destinos.

#### Scenario: Bounded checks avoid external state

- **DADO** el conjunto de checks del change
- **CUANDO** se ejecutan las validaciones locales
- **ENTONCES** no se toca estado real o compartido, no se abre ningún destino público y se obtiene evidencia de mocks, localhost, build, motor, web y Pages
