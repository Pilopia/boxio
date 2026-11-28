# Spec Delta

## ADDED Requirements

### Requirement: Coherent local configuration fields

La pantalla «Prepara tu partida» SHALL presentar sus campos de texto y numéricos con el mismo patrón visual base que los formularios de sala privada: etiqueta asociada y legible, altura, borde, radio, padding, tipografía, color, separación y tratamiento de foco coherentes. El patrón SHALL adaptarse a las filas de jugadores y a la composición del selector de tablero sin eliminar sus estructuras propias ni cambiar sus controles o validaciones.

#### Scenario: Local text and numeric fields share the visual contract
- **DADO** que se muestra la configuración local con nombres de jugadores y un tablero clásico
- **CUANDO** se inspeccionan los campos de apodo, filas y columnas
- **ENTONCES** los controles comparten altura, borde, radio, padding, tipografía, color y estado de foco con los campos equivalentes de las salas privadas, conservando la estructura de sus grupos

#### Scenario: Local labels remain associated and readable
- **DADO** un jugador que navega la configuración local con teclado o lector de pantalla
- **CUANDO** recorre los campos de apodo y dimensiones
- **ENTONCES** cada campo tiene una etiqueta visible y asociada, el orden de foco es comprensible y el texto no queda solapado ni truncado

#### Scenario: Local field focus is visible
- **DADO** un campo de texto o numérico de «Prepara tu partida»
- **CUANDO** recibe foco mediante teclado
- **ENTONCES** se muestra un indicador de foco visible con contraste suficiente sin depender exclusivamente del color del borde

#### Scenario: Local configuration fits the supported viewports
- **DADO** la configuración local en 360×640, 768×1024 o 1280×800 CSS px
- **CUANDO** se renderizan todos los campos de la composición seleccionada
- **ENTONCES** ningún campo queda recortado y la pantalla no produce desbordamiento horizontal

#### Scenario: Local configuration behavior remains unchanged
- **DADO** un usuario que completa la configuración local con los campos unificados
- **CUANDO** introduce apodos y dimensiones válidos o inválidos y pulsa la acción existente para continuar
- **ENTONCES** se conservan las mismas validaciones, mensajes, selección de tablero y transición de pantalla que antes del ajuste visual
