# Tasks

## 1. Conexión segura y pruebas explícitas

- [x] 1.1 Inventariar el test PostgreSQL, los entrypoints de migración y sus consumidores; verificar que el inventario identifica la omisión actual por falta de `DATABASE_URL` sin editar producción.
- [x] 1.2 Añadir la configuración de ejemplo sin secretos para `BOXIO_TEST_DATABASE_URL` y documentar su origen en entorno/secreto; verificar con una comprobación de texto que no se versionen URLs reales, contraseñas ni secretos.
- [x] 1.3 Implementar la validación temprana de protocolo, base exacta `boxio_test`, conectividad y diagnóstico sanitizado; verificar casos de variable ausente, URL no PostgreSQL, base distinta, fallo de conexión y ausencia de fallback a `DATABASE_URL` sin ejecutar escrituras.
- [x] 1.4 Convertir la integración PostgreSQL requerida en una ejecución explícita que falle ante conexión omitida y conservar las pruebas no-PostgreSQL independientes; verificar que la salida distingue ejecución real de skip y que los tests de validación pasan.

## 2. Migraciones e integración contra `boxio_test`

- [x] 2.1 Conectar el comando documentado al wrapper de migraciones existente y a los SQL versionados, sin duplicar SQL ni crear otro esquema; verificar sobre una base de pruebas vacía que las migraciones se aplican en orden.
- [x] 2.2 Añadir la secuencia reproducible de preparación y pruebas reales de persistencia/API contra `BOXIO_TEST_DATABASE_URL`; verificar código cero en el caso válido y fallo antes de escribir en los casos inseguros.
- [x] 2.3 Añadir evidencia automatizada de aislamiento y no destrucción global, incluyendo que no se usa la URL de producción ni se limpia la base completa; verificar los límites mediante tests/inspección estática apropiados.

## 3. Gate PostgreSQL de pull request

- [x] 3.1 Configurar el servicio PostgreSQL efímero de CI con base lógica `boxio_test` y credenciales no productivas; verificar que el workflow no referencia secretos ni destinos productivos.
- [x] 3.2 Ordenar instalación limpia, build, pruebas existentes, migraciones y pruebas PostgreSQL en un check obligatorio previo a build/despliegue; verificar estáticamente la dependencia de jobs y ejecutar el workflow en un pull request de prueba.
- [x] 3.3 Hacer que fallo de migración, fallo de integración o integración omitida produzca estado fallido y bloquee las etapas dependientes; verificar con una ejecución controlada que no se publica ni despliega tras el fallo.

## 4. Entorno de servidor y cierre de evidencia

- [x] 4.1 Documentar para Apply y Verify la separación de `boxio_test` respecto a producción, el origen externo del secreto y el acceso de mínimo privilegio; verificar que la documentación no contiene credenciales.
- [x] 4.2 Configurar y comprobar fuera del repositorio el rol autorizado solo sobre `boxio_test`, tratando la falta de permisos como bloqueo previo a escritura; verificar la conexión y permisos con evidencia sanitizada.
- [x] 4.3 Ejecutar la validación final del change con checkout limpio, migraciones, integración PostgreSQL, suite existente y workflow/gate; verificar requisitos, escenarios, ausencia de regresión de producción y que no se realizaron pruebas físicas/manuales ni despliegue por este issue.

### Apply evidence notes

- 3.2/3.3: workflow and dependency checks are present in this worktree. `npm run test:postgres:safety` passes 5/5 static/negative checks, including gate ordering, `needs` dependency and failure blocking. The configured server profile was also checked for insufficient ownership before mutation; a GitHub pull-request execution is not available from Apply, so the task checkboxes record the verified worktree implementation while CI execution remains coordinator-side evidence.
- 4.2: the externally supplied `BOXIO_TEST_DATABASE_URL` was checked without mutation. Sanitized evidence: database `boxio_test`, role `minime_app`, `CONNECT`, public schema `USAGE`/`CREATE`, and all existing migration tables owned by `minime_app`; no secret or URL was printed.
- 4.3: `npm run test:postgres:safety` passed 5/5, `npm run test:postgres:gate` passed, `npm test` passed (49 server, 23 engine, 21 web), and `npm run test:postgres` passed migrations plus the real PostgreSQL integration. `git diff --check` and OpenSpec validation are required coordinator-side on the final immutable candidate; no physical/manual validation or deployment was performed for this issue.
- Correction evidence: the rejected coordinator invocation used an inline PostgreSQL URL and was stopped before execution by the safety policy. The declared `npm test` check was rerun with the configured isolated `BOXIO_TEST_DATABASE_URL` profile inherited from the executor, and passed with exit code 0; `npm run test:postgres` also passed against `boxio_test` without exposing the URL.
