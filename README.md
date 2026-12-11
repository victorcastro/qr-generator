# QR Generator

[![CI](https://github.com/victorcastro/qr-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/victorcastro/qr-generator/actions/workflows/ci.yml)
[![Deploy](https://github.com/victorcastro/qr-generator/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/victorcastro/qr-generator/actions/workflows/deploy.yml)
[![Release](https://img.shields.io/github/v/release/victorcastro/qr-generator)](https://github.com/victorcastro/qr-generator/releases/latest)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

Paste a link, get its QR code, and download it as a PNG or copy it as an image.

**Live website:** [victorcastro.github.io/qr-generator](https://victorcastro.github.io/qr-generator/)

- The QR code is generated in your browser: the link is never sent to any server.
- No accounts, no ads.
- Interface in Spanish and English.
- Anonymous analytics, with consent in the EU, the EEA and the UK.

## Development

```bash
npm install
npm run dev      # local server
npm run build    # outputs dist/
```

Every push to `main` publishes the site to GitHub Pages and creates a release. Changes are listed in the [CHANGELOG](CHANGELOG.md).
