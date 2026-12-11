# Changelog

Todos los cambios relevantes de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [versionado semántico](https://semver.org/lang/es/).

## [1.3.0] - 2026-12-11

### Cambiado
- El QR ya no se genera mientras se escribe: se pide con el botón «Generar» o con Enter. Al pegar un link válido se genera al instante. Con el código ya generado, Enter copia la imagen.
- El botón «Generar» está dentro del campo, y el campo ya no lleva el icono de link a la izquierda.
- `qr_generated` se envía una vez por cada generación pedida, con el parámetro `method` (`button`, `enter`, `shortcut` o `paste`). `input_error` solo se envía al intentar generar.

### Corregido
- Un evento ya no arrastra parámetros del anterior en Google Tag Manager.

## [1.2.0] - 2026-12-11

### Añadido
- Botón «Pegar» dentro del campo en todos los dispositivos (antes solo en pantallas táctiles): lee el portapapeles y genera el QR con un clic.
- Avisos cuando el portapapeles está vacío o el navegador no permite leerlo, con el atajo de teclado como alternativa.
- Banner de cookies para la UE, el EEE y el Reino Unido (según la zona horaria del dispositivo): allí la analítica solo se carga si se acepta, y en el resto está activa por defecto; con «Rechazar» al mismo nivel que «Aceptar», opción para cambiar la decisión al pie y página «Privacidad y cookies» en español e inglés.
- Escaneo de secretos en CI (Gitleaks + bloqueo de archivos `.env`): corre en cada pull request y antes de cada deploy; si encuentra algo, no se publica.
- Google Tag Manager en el sitio publicado, que gestiona Google Analytics 4. Eventos de interacción en `dataLayer`: `qr_generated`, `input_error`, `link_paste`, `paste_button_error`, `qr_download`, `qr_copy`, `qr_copy_error`, `input_clear`, `language_change`, `source_click`. Nunca envía el link pegado y respeta Do Not Track / Global Privacy Control.

### Corregido
- En móviles, «Copiar imagen» ya no se sale de la tarjeta: los botones se apilan en pantallas de hasta 420 px.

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
