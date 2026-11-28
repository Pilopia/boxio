# Spec Delta

## ADDED Requirements

### Requirement: Coherent private-room form fields

Los formularios «Crear una sala» y «Unirse a una sala» SHALL presentar sus campos de texto y numéricos con el mismo patrón visual base que «Prepara tu partida»: etiquetas visibles y asociadas, altura, borde, radio, padding, tipografía, color, separación y tratamiento de foco coherentes. Las tarjetas celestes, la división entre acciones y la composición propia de la sala SHALL poder conservarse sin crear una excepción visual para los controles.

#### Scenario: Create and join fields share the visual contract
- **DADO** que se muestran las tarjetas para crear y unirse a una sala privada
- **CUANDO** se inspeccionan apodo, filas, columnas y código de invitación
- **ENTONCES** los campos de texto y número comparten las mismas dimensiones y tokens visuales base que los campos equivalentes de la configuración local, aunque cada tarjeta conserve su estructura

#### Scenario: Private-room labels remain associated and readable
- **DADO** un usuario que navega con teclado por crear o unirse a una sala
- **CUANDO** recorre apodo, dimensiones y código de invitación
- **ENTONCES** cada control tiene etiqueta visible y asociada, el orden de foco sigue el orden de la composición y el texto no queda solapado ni truncado

#### Scenario: Private-room field focus is visible
- **DADO** un campo de crear o unirse a una sala privada
- **CUANDO** recibe foco mediante teclado
- **ENTONCES** se muestra un indicador de foco visible y consistente con el de la configuración local sin perder legibilidad sobre la tarjeta

#### Scenario: Private-room forms fit the supported viewports
- **DADO** los formularios privados en 360×640, 768×1024 o 1280×800 CSS px
- **CUANDO** se renderizan las tarjetas de crear y unirse
- **ENTONCES** ningún campo queda recortado y no aparece desbordamiento horizontal

#### Scenario: Private-room behavior and protocol remain unchanged
- **DADO** un usuario que completa crear o unirse usando los campos unificados
- **CUANDO** introduce valores válidos o inválidos y ejecuta la acción existente
- **ENTONCES** se conservan los mismos mensajes, validaciones, llamadas y transiciones, sin cambiar identidad, reglas de sala ni protocolo online
