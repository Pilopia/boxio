# corporate-footer-navigation Specification

## Purpose

Define la identidad corporativa visible de Pilopia y su navegación institucional voluntaria sin alterar la experiencia ni las reglas del juego.

## Requirements

### Requirement: Footer corporativo compacto y separado de la propiedad
El frontend SHALL mostrar en Inicio, menú y resultados cuando corresponda un footer responsive con fondo `#1E1B18`, texto `#FFF8F4`, logo Pilopia legible, firma «Juegos hechos con cariño.», enlace de inicio a `https://pilopia.com/`, enlace «Colabora con Pilopia» a `https://pilopia.com/apoyanos/`, propiedad «© {año actual} Pilopia. Todos los derechos reservados.» y crédito «Desarrollado por Silverio Bernal» a `https://www.silverman.pro/`; el crédito SHALL permanecer separado y no sustituir la propiedad de Pilopia.

#### Scenario: Inicio local muestra footer completo
- **WHEN** se abre Inicio localmente
- **THEN** se muestran logo, firma, propiedad, enlaces institucionales y crédito separados dentro del footer oscuro

#### Scenario: Año de propiedad se genera automáticamente
- **WHEN** el footer se renderiza en un año calendario
- **THEN** la propiedad usa el año actual sin requerir una edición manual anual

### Requirement: Enlaces institucionales voluntarios y sin integración externa
Los enlaces de privacidad y términos SHALL apuntar respectivamente a `https://pilopia.com/privacidad/` y `https://pilopia.com/terminos/`; SHALL ser navegación normal activada por el usuario, sin apertura automática, precarga, solicitudes API, pagos, publicidad, registro, donaciones ni CTA superpuesto durante una partida.

#### Scenario: Hrefs se inspeccionan sin abrir sitios públicos
- **WHEN** una prueba inspecciona los enlaces del footer
- **THEN** encuentra los hrefs definidos y no se produce navegación ni solicitud externa por la inspección

#### Scenario: Activación es voluntaria
- **WHEN** el usuario no activa ningún enlace institucional
- **THEN** el juego no abre páginas externas ni carga recursos de esos sitios

### Requirement: Navegación accesible y compatible con partida activa
El footer SHALL conservar contraste, foco visible, navegación por teclado y comportamiento responsive; SHALL evitar scroll o pérdida de controles en 360×640 CSS px durante una partida móvil y SHALL conservar los colores y controles propios del juego fuera del footer.

#### Scenario: Footer no desplaza controles en partida móvil
- **WHEN** hay una partida activa en un viewport móvil compatible
- **THEN** los controles y el estado de la partida siguen utilizables, sin CTA superpuesto ni scroll introducido por el footer

#### Scenario: Enlaces son operables con teclado
- **WHEN** el usuario recorre el footer con teclado
- **THEN** todos los enlaces reciben foco visible y se activan en un orden comprensible

### Requirement: Marca canónica local
El frontend SHALL guardar el SVG proporcionado exactamente como `pilopia-logo-dark.svg`, reutilizar su contenido desde el catálogo local y no solicitarlo al portal ni generar una marca alternativa.

#### Scenario: SVG canónico coincide byte a byte
- **WHEN** se compara `pilopia-logo-dark.svg` con el contenido canónico de la solicitud
- **THEN** el archivo contiene exactamente el SVG indicado, incluidos viewBox, grupos, formas, colores, role y aria-label

### Requirement: Compatibilidad corporativa histórica
La sustitución de referencias visibles y metadatos históricos a Beastie Studio SHALL limitarse al alcance de identidad y navegación; SHALL conservar reglas, audios, datos, progreso local, identificadores de almacenamiento, paquetes y recursos históricos cuya renombración afectaría compatibilidad.

#### Scenario: Actualización no altera progreso ni reglas
- **WHEN** un usuario actualiza el frontend con progreso local existente
- **THEN** conserva progreso, reglas, audios y funcionamiento del juego
