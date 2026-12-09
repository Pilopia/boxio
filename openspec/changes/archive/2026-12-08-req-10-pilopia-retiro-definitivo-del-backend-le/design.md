# Design

## Context

El estado objetivo y los límites están definidos en `proposal.md` y en las deltas de este change. El cliente web ya consume contratos comunes de Pilopia API; el backend legado, su persistencia y su publicación en contenedor son superficies locales que deben retirarse sin tocar el motor, el cliente ni la publicación de Pages.

La validación disponible incluye build, pruebas del motor/web, PWA y Pages, además de E2E con Chromium configurado. Este change no tiene autoridad para desplegar, navegar a destinos públicos ni operar infraestructura compartida.

## Goals / Non-Goals

**Goals:**

- Probar primero la ausencia de dependencias desde `packages/engine` y `packages/web` hacia el backend legado.
- Retirar el workspace servidor y sus artefactos exclusivos solo después de pasar el gate de paridad e inventario.
- Dejar el workspace, lockfile, scripts, documentación y workflows coherentes con el estado sin servidor local.
- Conservar build de Pages, PWA, motor, cliente y las cuatro modalidades mediante dependencias sintéticas.
- Generar evidencia determinista local, incluyendo comprobaciones de `href` sin abrir destinos.

**Non-Goals:**

- No modificar el protocolo de Pilopia API ni implementar backend, proxy, persistencia o mocks de producción nuevos.
- No retirar `packages/engine`, `packages/web`, assets de juego, fixtures comunes ni configuración de infraestructura compartida.
- No ejecutar backup, rollback, migración, despliegue, pruebas públicas o comandos contra servidores; solo documentar el procedimiento operativo.
- No resolver decisiones abiertas de hosting, runtime o infraestructura fuera de lo necesario para retirar referencias locales.

## Decisions

### Retirada condicionada por un grafo de referencias

Se construirá un inventario de consumidores, imports, scripts, workspaces, comandos y workflows. Una referencia del cliente a una ruta, tipo o contrato legado, o una modalidad sin paridad local, bloquea la eliminación. Esto hace que el criterio de conservación sea verificable y evita que el nombre de un archivo determine por sí solo si es exclusivo.

Alternativa descartada: borrar el directorio servidor primero y descubrir dependencias mediante fallos posteriores; podría eliminar contratos necesarios y producir un cliente parcialmente funcional.

### Separar el cliente retenido del servidor retirado

El package manager y los scripts se ajustarán para que build/test recorran únicamente web y motor, mientras los mocks comunes se inyectan en los flujos online. No se añadirá un servidor sustituto al monorepo.

Alternativa descartada: conservar un servidor mínimo o un proxy local “por compatibilidad”; mantendría la dependencia y contradice el objetivo de retiro definitivo.

### Preservar Pages como superficie independiente

El build bajo `/boxio/`, sus recursos PWA y sus pruebas se verifican en localhost. El workflow `container-release` se elimina porque es exclusivo del backend legado; no se reutiliza para Pages ni se reemplaza por otro workflow.

Alternativa descartada: mantener el workflow con una condición de repositorio; eso preservaría una ruta operativa innecesaria y no cumple el retiro solicitado.

### Operación documentada, no ejecutada

`docs/ARCHITECTURE.md` describirá la topología sin backend local y `docs/DELIVERY.md` describirá la secuencia conceptual de backup, comprobación, retiro y rollback, con infraestructura compartida explícitamente excluida. La evidencia del change solo demostrará que el procedimiento está documentado.

Alternativa descartada: probar el procedimiento en un servidor o con datos reales; está fuera de autorización y convertiría una retirada local en una operación externa.

## Risks / Trade-offs

- **[Risk]** Una referencia textual o dinámica al backend puede escapar al inventario estático → **Mitigation:** combinar búsqueda de rutas/paquetes/scripts con build, tests y fixtures de las cuatro modalidades antes y después del retiro.
- **[Risk]** Eliminar demasiada configuración puede romper Pages → **Mitigation:** clasificar archivos compartidos antes de borrar y ejecutar las comprobaciones de artefacto, navegación y PWA en localhost.
- **[Risk]** Un contrato PostgreSQL histórico puede parecer requerido aunque ya no tenga consumidor → **Mitigation:** retirar solo la superficie exclusiva del servidor, conservar la documentación de límites compartidos y hacer explícita cualquier capability futura separada.
- **[Risk]** La ausencia de test público podría confundirse con falta de cobertura → **Mitigation:** registrar claramente que la exclusión es un requisito del change y usar mocks, fixtures y E2E localhost con Chromium.
- **[Trade-off]** El backend legado deja de estar disponible para desarrollo local → **Mitigation:** la paridad online se representa mediante mocks comunes; la operación real de Pilopia queda fuera del repositorio y fuera de esta validación.

## Migration Plan

1. Registrar el inventario y el grafo de referencias; detenerse si aparece una dependencia remanente o falta paridad.
2. Actualizar primero la documentación y los artefactos de planificación para que el límite sea revisable.
3. Retirar los artefactos exclusivos del backend, ajustar workspaces/dependencias/lockfile/scripts y eliminar referencias huérfanas.
4. Ejecutar build y pruebas del motor/web, PWA/Pages y E2E localhost con fixtures de local, máquina, privado y público; inspeccionar hrefs sin abrirlos.
5. Documentar el procedimiento operativo de backup/rollback sin ejecutarlo. Si una validación falla, restaurar los cambios del candidato mediante el flujo Git/PR autorizado y mantener el backend hasta resolver la causa.

No hay migración de datos ni despliegue asociado a este change. El rollback operativo real, si algún día se autoriza, requiere una decisión y ejecución separadas.

## Open Questions

No quedan preguntas abiertas que puedan resolverse sin cambiar el alcance, los contratos o la matriz de validación de este change. Las decisiones de operación real permanecen fuera de alcance, no se convierten en supuestos.
