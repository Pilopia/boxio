## ADDED Requirements

### Requirement: Staging LAN y promoción controlada a GitHub Pages

Al integrarse un cambio en `main`, el workflow SHALL desplegar el sitio compilado en `192.168.0.194:8097` mediante el runner `boxio-deploy` y guardar el artefacto `boxio-pages-<SHA>` sin publicar en producción. Al fusionarse un PR `doc-close-*`, el workflow de promoción SHALL publicar en GitHub Pages el artefacto validado correspondiente al SHA padre del merge.

#### Scenario: Promoción tras cierre documental
- **GIVEN** un SHA integrado en `main` con corrida exitosa de `deploy-pages.yml`
- **WHEN** se fusiona un PR `doc-close-*` en `main`
- **THEN** `promote-pages.yml` descarga `boxio-pages-<SHA>` y lo publica en GitHub Pages sin reconstruir la aplicación
