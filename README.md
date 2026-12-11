# Generador de QR · QR Generator

Pega un link y obtén su código QR. Descárgalo en PNG (1024 × 1024) o cópialo como imagen para pegarlo donde quieras.

Todo ocurre en tu navegador: el link no se envía a ningún servidor y no hay anuncios.

**Analítica:** el sitio publicado carga Google Tag Manager, que gestiona Google Analytics 4. Solo cuenta visitas y acciones anónimas (ver tabla). En la UE, el EEE y el Reino Unido solo se carga si aceptas el banner de cookies; en el resto está activa por defecto (ver `privacy.html`). Nunca envía el link que pegas, y no se carga si tu navegador activa Do Not Track o Global Privacy Control. El ID no está en el repositorio: el deploy lo toma de la variable de GitHub Actions `VITE_GTM_ID` (**Settings → Secrets and variables → Actions → Variables**). Sin esa variable, el sitio se compila sin analítica. Para un build local con analítica, copia `.env.example` a `.env`.

### Eventos (dataLayer)

Se envían como `dataLayer.push({ event, ...parámetros })`. Solo llevan valores fijos; nunca el link, su dominio ni el texto del portapapeles. Están definidos en `src/analytics.ts`.

| Evento | Parámetros | Cuándo |
|---|---|---|
| `qr_generated` | `method`: `button` · `enter` · `shortcut` · `paste`; `input_method`: `typed` · `field_paste` · `global_shortcut` · `paste_button`; `scheme_added`: `yes` · `no` | Se pega un link válido, o se genera con el botón, Enter o ⌘/Ctrl+S |
| `input_error` | `reason`: `invalid` · `too_long` | Se intenta generar con un valor que no sirve |
| `link_paste` | `method`: `field` · `global_shortcut` · `paste_button` | Se pega un link |
| `paste_button_error` | `reason`: `clipboard_empty` · `permission_denied` | El botón «Pegar» no pudo leer el portapapeles |
| `qr_download` | `method`: `button` · `shortcut` | Se descarga el PNG |
| `qr_copy` | `method`: `button` · `enter` | Se copia la imagen |
| `qr_copy_error` | `reason`: `unsupported` · `failed` | Falla la copia |
| `input_clear` | `method`: `button` · `escape` | Se borra el campo |
| `language_change` | `language`: `es` · `en` | Se cambia el idioma |
| `source_click` | — | Clic en «Código abierto en GitHub» |

### Configuración en Google Tag Manager

1. **Etiqueta de Google** con el ID de medición de tu propiedad GA4, activador *Initialization – All Pages*. En su configuración, añade `allow_google_signals = false` y `allow_ad_personalization_signals = false`.
2. **Variables de capa de datos** (versión 2): `input_method`, `scheme_added`, `method`, `reason`, `language`.
3. **Activador** *Evento personalizado* con nombre de evento (expresión regular) `^(qr_generated|input_error|link_paste|paste_button_error|qr_download|qr_copy|qr_copy_error|input_clear|language_change|source_click)$`.
4. **Etiqueta GA4 – Evento** con el mismo ID de medición, nombre de evento `{{Event}}`, los cinco parámetros mapeados a sus variables, y el activador del paso 3.
5. Publica el contenedor. En GA4, registra los parámetros como dimensiones personalizadas (ámbito de evento) en **Administrar → Definiciones personalizadas**.

*Paste a link, get a QR code, download it as a PNG or copy it as an image. Everything runs in your browser.*

## Atajos

| Acción | macOS | Windows / Linux |
|---|---|---|
| Pegar desde cualquier parte | ⌘ V | Ctrl V |
| Descargar PNG | ⌘ S | Ctrl S |
| Generar el QR (con el foco en el campo) | Enter | Enter |
| Copiar imagen (con el QR ya generado) | Enter | Enter |
| Borrar el campo | Esc | Esc |

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # genera dist/
```

Stack: Vite + TypeScript, [`qrcode`](https://github.com/soldair/node-qrcode) (corrección de errores M, margen de 4 módulos).

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub.
2. En **Settings → Pages → Build and deployment**, elige **Source: GitHub Actions**.
3. Cada push a `main` construye y publica el sitio con `.github/workflows/deploy.yml`.

El build usa rutas relativas (`base: './'`), así que funciona en `usuario.github.io/<repo>/` sin configurar nada.
