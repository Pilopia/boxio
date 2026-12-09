# Spec Delta

## ADDED Requirements

### Requirement: Footer y recursos institucionales respetan la PWA local

La PWA SHALL incluir el logo local y los estilos necesarios del footer bajo el prefijo de recursos existente, sin CDN, llamadas a sitios institucionales ni cambios que interrumpan una partida activa o el funcionamiento offline local.

#### Scenario: PWA preparada sirve el footer sin red

- **WHEN** se revisita la PWA preparada sin conexión
- **THEN** shell, logo local, estilos y entrada local siguen resolviéndose desde el build o caché sin solicitudes a sitios públicos

#### Scenario: Actualización no recarga una partida activa

- **WHEN** se detecta una nueva versión mientras una partida local está activa
- **THEN** el footer y la pantalla permanecen activos sin recarga forzada ni pérdida de turno
