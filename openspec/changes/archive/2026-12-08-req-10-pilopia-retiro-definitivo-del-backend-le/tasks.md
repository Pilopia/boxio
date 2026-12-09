# Tasks

## 1. Inventario y gate de conservación

- [x] 1.1 Inventariar `packages/server`, `ops/bootstrap/api`, Dockerfiles, compose, scripts, migraciones, workflow `container-release`, workspaces, dependencias, lockfile y referencias de rutas antiguas; verificar que el inventario distingue `packages/engine`, `packages/web`, Pages e infraestructura compartida protegidos.
- [x] 1.2 Trazar imports, scripts y fixtures del cliente hacia el backend legado y comprobar la paridad de local, máquina, privado y público con datos sintéticos; verificar que cualquier dependencia remanente conserva el backend y detiene las tareas de retiro.

## 2. Retirada del workspace legado

- [x] 2.1 Retirar únicamente los archivos y directorios exclusivos identificados por el inventario, incluyendo el workspace servidor y la publicación de contenedores; verificar que no se eliminan `packages/engine`, `packages/web`, Pages, assets ni infraestructura compartida.
- [x] 2.2 Ajustar `package.json`, workspaces, lockfile y scripts para el conjunto retenido de web y motor; verificar instalación/build sin workspace servidor y ausencia de dependencias o comandos huérfanos.
- [x] 2.3 Eliminar referencias del cliente y del repositorio a rutas, paquetes, migraciones o scripts del backend legado; verificar mediante búsqueda acotada y compilación que no quedan referencias exclusivas necesarias.

## 3. Documentación y contratos

- [x] 3.1 Actualizar `docs/ARCHITECTURE.md` para describir el cliente migrado, el motor retenido y la retirada local del backend, sin crear backend, proxy o persistencia nuevos; verificar que distingue la operación real de la validación local.
- [x] 3.2 Actualizar `docs/DELIVERY.md` con el alcance del change, backup/rollback documental, exclusión de infraestructura compartida y validaciones públicas posteriores independientes; verificar que no promete despliegue ni ejecución en servidor.
- [x] 3.3 Revisar referencias de documentación, workflow y configuración para conservar el build de Pages bajo `/boxio/`; verificar que solo los enlaces se inspeccionan como valores `href` y no se abren destinos.

## 4. Verificación local y E2E

- [x] 4.1 Ejecutar el build y las pruebas automatizadas retenidas del motor y web con mocks comunes, sin datos reales ni scripts PostgreSQL remotos; verificar las cuatro modalidades local, máquina, privado y público.
- [x] 4.2 Ejecutar con el ejecutor configurado las comprobaciones de navegador declaradas para PWA y Pages en localhost, incluyendo navegación, recarga bajo `/boxio/`, recursos y simuladores; verificar evidencia observable y no ejecutar `test:playwright:public`.
- [x] 4.3 Ejecutar las comprobaciones unitarias/estáticas de Pages y verificar que el artefacto conserva `dist/web`, `404.html`, `.nojekyll`, manifest, `ngsw.json` y recursos locales sin destinos públicos.
- [x] 4.4 Revisar el diff final contra la especificación y verificar que no se tocaron datos reales, recursos compartidos, servidores, DNS, otros repositorios, Drive ni infraestructura; registrar cualquier fallo como bloqueo de la retirada, no como excepción.
