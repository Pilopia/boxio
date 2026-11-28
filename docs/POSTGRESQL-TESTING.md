# Pruebas PostgreSQL

Las pruebas usan exclusivamente `BOXIO_TEST_DATABASE_URL` y la base exacta `boxio_test`. El valor real se inyecta desde el entorno seguro de Apply/Verify o desde el secreto del workflow; nunca se versiona ni se toma `DATABASE_URL` como fallback.

El rol de pruebas debe tener acceso mínimo únicamente a `boxio_test` y permisos para las migraciones. La existencia de la base no demuestra autorización: `node scripts/postgresql-test-safety.mjs` comprueba conexión, base, rol y privilegios antes de cualquier migración. Si falla, el gate termina sin escribir.

Ejecutar `npm run test:postgres:safety` para validaciones negativas y `npm run test:postgres` para migraciones e integración real. No se limpian bases globales ni se usa producción. Las pruebas físicas, validación manual y despliegue quedan fuera de este change.
