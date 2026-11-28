# Proposal

## Why

Las pruebas PostgreSQL pueden omitirse cuando falta `DATABASE_URL` y el único destino configurado puede apuntar accidentalmente a producción. Esto hace que un `npm test` verde no demuestre migraciones ni persistencia reales, y permite que CI construya o despliegue sin haber validado la integración; el cambio establece una ruta segura y reproducible contra `boxio_test` ahora que existe una base separada, pero cuyo acceso aún debe comprobarse.

## What Changes

- Introducir una configuración explícita de pruebas mediante `BOXIO_TEST_DATABASE_URL`, con ejemplo sin credenciales y documentación de que el valor real proviene del entorno o secreto de Boxio.
- Rechazar antes de cualquier escritura las conexiones que no sean PostgreSQL, no apunten exactamente a `boxio_test`, fallen al conectar o dependan de `DATABASE_URL` como fallback; no limpiar la base completa.
- Documentar y reutilizar el mecanismo existente de migraciones para preparar una base de pruebas vacía y ejecutar las pruebas reales de persistencia y API en orden.
- Configurar CI de pull request con PostgreSQL efímero, nombre lógico `boxio_test`, credenciales no productivas y un check obligatorio que falle si la integración se omite o falla.
- Hacer que la instalación limpia, build, pruebas existentes, migraciones y pruebas PostgreSQL precedan cualquier build o despliegue del pipeline de PR.
- Documentar el acceso de mínimo privilegio de Apply y Verify a la base de servidor `boxio_test`, separada de producción, sin asumir que la existencia de la base concede acceso.
- Mantener fuera de alcance una nueva base o servicio persistente, ORM, framework de migraciones, cambios de producción, funcionalidad del juego, pruebas físicas/manuales y despliegue causado por este issue.

## Capabilities

### New Capabilities

- `postgresql-test-safety`: configuración, validación, migraciones, pruebas de integración, aislamiento de CI y prerrequisitos seguros para Apply/Verify contra `boxio_test`.

### Modified Capabilities

- Ninguna. Los requisitos existentes de persistencia y matchmaking no cambian; este cambio define la seguridad y evidencia de su entorno de prueba.

## Impact

- Scripts/configuración de pruebas del workspace Node.js, especialmente la prueba de persistencia PostgreSQL que actualmente puede omitirse.
- Wrappers y documentación del mecanismo de migraciones en `packages/server/migrations/`.
- Workflow de CI de pull request y su orden respecto a build/despliegue.
- Documentación de entorno y secretos para Apply/Verify en servidor.
- No cambia la API de producción, el esquema lógico del juego ni los datos de la base productiva.
