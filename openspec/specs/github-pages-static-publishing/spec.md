# github-pages-static-publishing Specification

## Purpose

Define el contrato observable para empaquetar y servir el frontend estático de Boxio bajo `/boxio/`, preservando la PWA, los recursos locales, los flujos simulados y las barreras de publicación del repositorio.

## Requirements

### Requirement: Static artifact is rooted at the Boxio subpath

El artefacto local de publicación SHALL contener `dist/web`, `404.html` y `.nojekyll`, y SHALL resolver la entrada, el manifest, `ngsw.json`, los assets y las rutas internas bajo `/boxio/` sin depender de la raíz del dominio. El workflow existente de GitHub Pages SHALL conservar su base `/boxio/`.

#### Scenario: Production artifact exposes the required publication files

- **DADO** un build de producción ejecutado con el tooling declarado del repositorio
- **CUANDO** se inspecciona el directorio de publicación local
- **ENTONCES** existen `dist/web/index.html`, `dist/web/404.html` y `dist/web/.nojekyll`, y el HTML generado referencia el prefijo `/boxio/` para sus rutas publicables

#### Scenario: PWA resources resolve below the prefix

- **DADO** el artefacto estático preparado bajo `/boxio/`
- **CUANDO** se inspeccionan `index.html`, `ngsw.json`, el manifest y sus referencias a recursos
- **ENTONCES** sus URLs relativas o absolutas resolubles apuntan al prefijo `/boxio/` y no a la raíz `/`, a un CDN ni a un servicio externo

### Requirement: Prefixed navigation and reload preserve the application shell

La publicación SHALL permitir abrir Inicio, navegar a una ruta interna y recargarla bajo `/boxio/` conservando el shell de Boxio y una respuesta de fallback compatible con GitHub Pages, sin exigir cambios en la API o el backend.

#### Scenario: Direct entry and reload under the subpath

- **DADO** `dist/web` servido localmente bajo `/boxio/`
- **CUANDO** se abre Inicio, se navega a una ruta interna disponible y se recarga esa ruta
- **ENTONCES** la aplicación vuelve a mostrar el shell correcto bajo `/boxio/` sin errores de recursos ni navegación a `/`

#### Scenario: Missing static route uses the local fallback

- **DADO** una URL de aplicación bajo `/boxio/` que no corresponde a un archivo estático
- **CUANDO** el servidor local aplica la estrategia de fallback del artefacto
- **ENTONCES** entrega `404.html` de la publicación y la entrada de Boxio puede iniciar sin consultar un sitio o API público

### Requirement: Local and simulated-online behavior remains available from the prefixed shell

El shell publicado SHALL conservar la entrada a juego local o contra la máquina con tablero, turnos, audio y recursos locales funcionando, y SHALL conservar el flujo de sala y reconexión cuando el servicio online sea un simulador local. Este change SHALL no convertir el frontend estático en autoridad del juego ni modificar el protocolo online existente.

#### Scenario: Local game uses only synthetic local dependencies

- **DADO** un artefacto servido bajo `/boxio/` y datos sintéticos locales
- **CUANDO** se inicia y se juega una partida local o contra la máquina
- **ENTONCES** el tablero, el turno, el audio y los recursos se cargan y funcionan sin llamadas a producción ni assets externos

#### Scenario: Simulated private room reconnects without contract drift

- **DADO** un servicio online simulado en el entorno local y un cliente servido bajo `/boxio/`
- **CUANDO** se abre una sala, se interrumpe la conexión y se reconecta con la credencial de prueba
- **ENTONCES** se conserva la identidad, el estado y el comportamiento de reconexión definido por la capacidad online existente, sin usar un servidor público

### Requirement: Container publication remains guarded in the Pilopia copy

El workflow legado de publicación de contenedores SHALL conservar la condición exacta `github.repository == 'silverberdi/boxio'` para autorizar publicación o despliegue. Una inspección local de un evento de pull request en la copia Pilopia SHALL demostrar que esa condición no autoriza dichas acciones.

#### Scenario: Pull request from Pilopia cannot publish containers

- **DADO** el workflow legado y un contexto sintético de pull request con repositorio distinto de `silverberdi/boxio`
- **CUANDO** se evalúan estáticamente las condiciones de publicación y despliegue
- **ENTONCES** ninguna de esas acciones queda autorizada y la condición de repositorio permanece intacta

### Requirement: Validation is local, synthetic, and bounded

La entrega SHALL producir evidencia automatizada reproducible del artefacto y de los escenarios de navegador ejecutados localmente con datos sintéticos. SHALL excluir `test:playwright:public`, scripts que apunten a producción, consultas de sitios o APIs públicos y despliegues. La validación física posterior al despliegue SHALL permanecer fuera de este change.

#### Scenario: Local automated checks omit public targets

- **DADO** el conjunto de comandos de prueba declarado para el repositorio
- **CUANDO** se ejecuta la validación de este change en el entorno local
- **ENTONCES** se ejecutan únicamente comprobaciones locales y sintéticas del build, navegación, PWA y simuladores, y no se ejecuta `test:playwright:public` ni un script dirigido a producción

#### Scenario: Physical and public validation remain pending

- **DADO** que no se despliega un candidato durante este change
- **CUANDO** se registra la evidencia de cierre
- **ENTONCES** no se afirma validación en GitHub Pages, dispositivos reales, sitios públicos, APIs públicas o DNS; esas comprobaciones quedan como seguimiento posterior independiente
