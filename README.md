# Generador de QR · QR Generator

Pega un link y obtén su código QR. Descárgalo en PNG (1024 × 1024) o cópialo como imagen para pegarlo donde quieras.

Todo ocurre en tu navegador: el link no se envía a ningún servidor, no hay analítica ni anuncios.

*Paste a link, get a QR code, download it as a PNG or copy it as an image. Everything runs in your browser.*

## Atajos

| Acción | macOS | Windows / Linux |
|---|---|---|
| Pegar desde cualquier parte | ⌘ V | Ctrl V |
| Descargar PNG | ⌘ S | Ctrl S |
| Copiar imagen (con el foco en el campo) | Enter | Enter |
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
