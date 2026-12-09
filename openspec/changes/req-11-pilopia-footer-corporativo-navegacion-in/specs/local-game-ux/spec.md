# Spec Delta

## ADDED Requirements

### Requirement: Footer fuera del área de juego

La experiencia local SHALL renderizar el footer sin superponerlo al tablero, turno, marcadores ni controles, conservar la composición mobile-first y no introducir scroll durante una partida activa.

#### Scenario: Partida móvil conserva controles

- **WHEN** se juega una partida activa en 360×640 CSS px
- **THEN** tablero, turno, marcadores y controles siguen visibles y utilizables sin CTA de apoyo superpuesto

#### Scenario: Colores del juego no se sustituyen

- **WHEN** se renderiza una pantalla de juego con footer
- **THEN** solo el footer usa su fondo y texto corporativos, mientras el tablero y la interfaz conservan sus colores propios
