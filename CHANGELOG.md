# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [1.1.0] - 2026-12-11

### Añadido
- Cada commit o merge a `main` publica una GitHub Release `vX.Y.Z` con las notas de esta sección del CHANGELOG.

### Cambiado
- Actions actualizadas a sus versiones mayores actuales (checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5), sin el aviso de Node 20 obsoleto.

## [1.0.0] - 2026-12-11

### Añadido
- Generador de QR: pega un link y el código aparece al instante, generado en el navegador.
- Descargar PNG (1024 × 1024) y copiar como imagen al portapapeles.
- Interfaz en español e inglés con detección del idioma del navegador.
- Modo claro y oscuro según el sistema.
- Atajos de teclado: ⌘/Ctrl V pegar, ⌘/Ctrl S descargar, Enter copiar, Esc borrar.
- Despliegue automático a GitHub Pages con validación de versión y CHANGELOG.
