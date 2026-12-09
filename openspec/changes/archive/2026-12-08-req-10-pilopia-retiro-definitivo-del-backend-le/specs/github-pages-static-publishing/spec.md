# Spec Delta

## REMOVED Requirements

### Requirement: Container publication remains guarded in the Pilopia copy

**Reason**: El workflow `container-release` pertenece exclusivamente al backend legado y se retira junto con ese backend; ya no debe existir una ruta local de publicación de contenedores que mantener o autorizar.

**Migration**: Conservar únicamente el build y la validación local de GitHub Pages bajo `/boxio/`. Las operaciones de infraestructura compartida y cualquier despliegue se gestionan fuera de este change, con backup y rollback documentados.

#### Scenario: Pull request from Pilopia cannot publish containers [REMOVED]
- **DADO** el workflow legado de publicación de contenedores
- **CUANDO** se evalúa este change
- **ENTONCES** el requisito deja de aplicar porque el workflow se retira y no se autoriza ninguna publicación de contenedores
