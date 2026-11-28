# Design

## Context

El workspace Node.js ya tiene migraciones SQL con wrappers Python y una prueba de persistencia que puede omitirse cuando falta `DATABASE_URL`. `ops/server/compose.yaml` usa la base productiva para la API, por lo que la configuración de pruebas debe permanecer separada. El workflow de release de contenedores debe consumir un resultado de validación previo, no sustituirlo.

## Goals / Non-Goals

**Goals:**

- Hacer que la conexión de prueba sea explícita, parseable y validada antes de cualquier escritura.
- Reutilizar los wrappers/migraciones existentes y producir evidencia de que la integración realmente corrió.
- Aislar CI con PostgreSQL efímero y ordenar el gate antes de build/despliegue.
- Documentar el acceso mínimo de Apply/Verify sin trasladar secretos al repositorio.

**Non-Goals:**

- Crear una base persistente nueva, alterar producción, cambiar el esquema de juego o añadir una tecnología de persistencia.
- Resolver despliegues, credenciales reales del servidor o pruebas físicas/manuales dentro de este change.

## Decisions

### Variable dedicada y validación defensiva

La única entrada aceptada para integración será `BOXIO_TEST_DATABASE_URL`. Un validador temprano comprobará protocolo, nombre de base y conectividad, y producirá errores sin imprimir la URL completa ni secretos. Se elige una variable dedicada sobre reutilizar `DATABASE_URL` porque la ambigüedad de entorno es precisamente el riesgo que este change debe eliminar.

### Reutilización del mecanismo de migraciones

La preparación invocará el wrapper existente y sus SQL versionados en orden; no se añadirá un runner paralelo. Esto preserva la misma secuencia que usa el servidor y evita divergencia de esquemas. La alternativa de crear un esquema de pruebas separado queda descartada porque el contrato exige la base `boxio_test` y aislamiento por destino.

### Prueba explícita, no omisión silenciosa

El comando de integración distinguirá entre conexión no configurada, conexión insegura, fallo de migración y suite ejecutada. Una integración requerida ausente será error. Esta decisión prioriza evidencia sobre compatibilidad con el comportamiento actual de `npm test`, que puede seguir teniendo pruebas sin servicios externos, pero el gate PostgreSQL será explícito.

### CI efímera y secuencial

El workflow de pull request declarará PostgreSQL efímero con base lógica `boxio_test` y credenciales de CI. La instalación/build/pruebas/migración/integración formarán un check previo a las etapas de imagen o despliegue. Se elige el servicio efímero para evitar datos compartidos y secretos productivos; Apply/Verify conservarán su entorno de servidor separado y documentado.

### Acceso de Apply/Verify como prerrequisito operativo

La documentación indicará la comprobación de autorización real del rol sobre `boxio_test`, sin incluir valores secretos. Si el acceso no está configurado, Verify debe quedar bloqueado con diagnóstico; la existencia nominal de la base no se tratará como prueba de permisos.

## Risks / Trade-offs

- [Riesgo] Un rol de CI o servidor puede tener permisos insuficientes aunque la base exista → Mitigación: validación de conexión y permisos antes de migrar, con diagnóstico sin secretos.
- [Riesgo] Una URL podría contener caracteres o parámetros inesperados → Mitigación: usar un parser PostgreSQL confiable, comparar el nombre de base normalizado y no aceptar fallback implícito.
- [Riesgo] El servicio efímero puede divergir de la versión del servidor → Mitigación: fijar la versión ya compatible con el proyecto en el workflow y mantener Apply/Verify contra el PostgreSQL autorizado del servidor.
- [Riesgo] El orden de CI podría permitir publicar una imagen antes del gate → Mitigación: expresar la dependencia de jobs/checks en el workflow y verificarla estáticamente y en ejecución.
- [Riesgo] La prueba de integración podría volver a marcarse como skip → Mitigación: hacer que el comando de integración falle si la variable dedicada falta o si no existe evidencia de ejecución.

## Migration Plan

1. Añadir la configuración de ejemplo y el validador sin modificar la URL de producción.
2. Documentar el comando que valida, aplica migraciones existentes y ejecuta integración contra `boxio_test`.
3. Configurar el job efímero de pull request y su dependencia obligatoria para las etapas posteriores.
4. Configurar fuera del repositorio el rol mínimo de servidor y verificar Apply/Verify contra `boxio_test`.
5. Para rollback, retirar el gate/configuración nueva solo mediante una revisión aprobada; nunca cambiar el destino de pruebas a producción como mecanismo de recuperación.

## Open Questions

No quedan preguntas abiertas que puedan resolverse sin cambiar el contrato: el nombre lógico `boxio_test`, la variable dedicada, el rechazo de fallback y el orden obligatorio de CI están fijados por el request.
