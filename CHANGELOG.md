# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.4.0] - 2026-12-11

### Added
- Link sharing preview: Open Graph and `twitter:card` tags on the main page and on "Privacy and cookies", with a 1200 × 630 image.
- Canonical URL on both pages and a description on "Privacy and cookies".

### Changed
- Shorter README, with the link to the live website and badges, now fully in English.

## [1.3.0] - 2026-12-11

### Changed
- The QR code is no longer generated while typing: it is requested with the "Generate" button or with Enter. Pasting a valid link generates it instantly. Once the code is generated, Enter copies the image.
- The "Generate" button is inside the field, and the field no longer has the link icon on the left.
- `qr_generated` is sent once per requested generation, with the `method` parameter (`button`, `enter`, `shortcut` or `paste`). `input_error` is only sent when trying to generate.

### Fixed
- An event no longer carries over parameters from the previous one in Google Tag Manager.

## [1.2.0] - 2026-12-11

### Added
- "Paste" button inside the field on all devices (previously only on touch screens): it reads the clipboard and generates the QR code with one click.
- Notices when the clipboard is empty or the browser does not allow reading it, with the keyboard shortcut as an alternative.
- Cookie banner for the EU, the EEA and the UK (based on the device's time zone): there, analytics only loads if accepted, and elsewhere it is on by default; with "Reject" at the same level as "Accept", an option to change the decision in the footer, and a "Privacy and cookies" page in Spanish and English.
- Secret scanning in CI (Gitleaks + `.env` file blocking): it runs on every pull request and before every deploy; if it finds anything, nothing is published.
- Google Tag Manager on the published site, which manages Google Analytics 4. Interaction events in `dataLayer`: `qr_generated`, `input_error`, `link_paste`, `paste_button_error`, `qr_download`, `qr_copy`, `qr_copy_error`, `input_clear`, `language_change`, `source_click`. It never sends the pasted link and respects Do Not Track / Global Privacy Control.

### Fixed
- On mobile, "Copy image" no longer overflows the card: the buttons stack on screens up to 420 px wide.

## [1.1.0] - 2026-12-11

### Added
- Every commit or merge to `main` publishes a GitHub Release `vX.Y.Z` with the notes from this CHANGELOG section.

### Changed
- Actions updated to their current major versions (checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5), without the deprecated Node 20 warning.

## [1.0.0] - 2026-12-11

### Added
- QR code generator: paste a link and the code appears instantly, generated in the browser.
- Download PNG (1024 × 1024) and copy as an image to the clipboard.
- Interface in Spanish and English with browser language detection.
- Light and dark mode following the system.
- Keyboard shortcuts: ⌘/Ctrl V paste, ⌘/Ctrl S download, Enter copy, Esc clear.
- Automatic deployment to GitHub Pages with version and CHANGELOG validation.
