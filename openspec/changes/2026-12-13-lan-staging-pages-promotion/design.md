# Design: Staging LAN y promoción inmutable en `boxio`

- En `push` a `main`, el runner `self-hosted` (`boxio-deploy`) ejecuta build/tests, compila con `--base-href /boxio/`, verifica el artefacto estático, levanta `boxio-staging` en `192.168.0.194:8097` y sube `dist/web` como `boxio-pages-${GITHUB_SHA}`.
- En `pull_request` `closed` (merged, rama `doc-close-*`), `promote-pages.yml` resuelve `${MERGE_SHA}^1`, ubica la corrida exitosa de `deploy-pages.yml`, descarga `boxio-pages-${SHA}` y lo publica en GitHub Pages.
