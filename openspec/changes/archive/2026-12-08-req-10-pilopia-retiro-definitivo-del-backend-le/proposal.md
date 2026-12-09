# Proposal

## Why

El cliente Boxio ya tiene paridad funcional con Pilopia API para las modalidades online y el backend legado del monorepo dejó de ser una dependencia válida del producto. Mantenerlo añade workspaces, infraestructura, migraciones, scripts y workflows que pueden volver a introducir rutas antiguas o confundir la autoridad del cliente, por lo que este incremento prepara su retirada local con una condición explícita: si falta paridad o queda una dependencia real, el backend se conserva.

## What Changes

- Inventariar las referencias exclusivas del backend legado y retirar únicamente `packages/server`, `ops/bootstrap/api`, Dockerfiles y compose del servidor, scripts y migraciones PostgreSQL legados, y el workflow `container-release`, junto con sus workspaces, dependencias, lockfile y scripts huérfanos.
- Mantener `packages/engine`, `packages/web`, el build y las pruebas de GitHub Pages, los fixtures/mocks comunes y las cuatro modalidades: local, máquina, privado y público.
- Actualizar `docs/ARCHITECTURE.md` y `docs/DELIVERY.md` para describir la retirada local después de la paridad del cliente y separar las operaciones reales y las validaciones públicas posteriores al despliegue.
- Definir backup y rollback como procedimiento documental, excluyendo la infraestructura compartida y sin ejecutar el procedimiento en ningún servidor.
- Verificar la compilación sin workspace servidor y los flujos de las cuatro modalidades con datos sintéticos, mocks y E2E en localhost.
- Prohibir durante este change el acceso a datos reales, recursos compartidos, URLs públicas, otros repositorios, Drive, servidores, DNS, despliegues, `test:playwright:public` y scripts de bases de datos remotas; los enlaces se validarán inspeccionando sus valores `href`.
- Conservar el backend legado y no eliminar funcionalidad si el inventario detecta una dependencia remanente o si la paridad funcional local no está demostrada.

## Capabilities

### New Capabilities

- `legacy-backend-retirement`: contrato de inventario, retirada condicionada, conservación del cliente/motor, límites operativos y validación local para retirar el backend legado de Boxio.

### Modified Capabilities

- `foundation-workspace`: el workspace servidor deja de formar parte del workspace soportado; web y motor siguen siendo compilables y testeables.
- `github-pages-static-publishing`: se conserva la publicación estática de Pages y sus barreras locales, mientras se retira el workflow de publicación de contenedores legado.
- `postgresql-test-safety`: las rutas, migraciones y pruebas PostgreSQL exclusivas del backend legado dejan de formar parte del repositorio; la infraestructura compartida y cualquier dato real quedan fuera del procedimiento de retirada.

## Impact

- Repositorio: `package.json`, workspaces, lockfile, scripts, configuración Docker/compose, `packages/server`, `ops/bootstrap/api`, migraciones y workflow de contenedores.
- Cliente y motor: `packages/web` y `packages/engine` deben permanecer sin dependencia de rutas, paquetes o tipos exclusivos del backend legado.
- Documentación: `docs/ARCHITECTURE.md` y `docs/DELIVERY.md` deben reflejar el nuevo límite y el procedimiento de backup/rollback sin prometer ejecución operativa.
- Validación: build del cliente y motor, pruebas web/motor, PWA/Pages y E2E localhost con mocks; no se valida producción ni el backend Pilopia real.
- No cambia el contrato de Pilopia API ni se crea backend, proxy, persistencia, infraestructura o despliegue nuevo.
