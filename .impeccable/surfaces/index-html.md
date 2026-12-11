---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: home (index.html)

Mode: Operate. Single-task tool page: paste a link, get a QR, download PNG or copy the image. Audience: the general public, often with the link already on the clipboard. Constraints: GitHub Pages under a base path, ES/EN, no runtime network calls. Quality bar chosen by the user: Raycast / Arc (compact, fast, keyboard-first, fine microinteractions).

## Direction contract

THESIS: The category standard, executed impeccably: one centered card that does a single job. It refuses extra screens, a "Generate" button, settings panels, ads and upsells.
OWN-WORLD: System UI type (SF / Segoe), neutral cool gray ground (#F9FAFB light, #0B0D12 dark), white card (#FFFFFF / #12151C) with a 1px hairline and a soft offset shadow, one blue accent (#2563EB / #4F8BFF) only on the primary action, focus ring and selection. 10px control radius, 16px card radius.
STORY: The visitor pastes (or presses ⌘V anywhere), sees the code appear instantly, understands it is generated locally, then downloads or copies it and leaves.
FIRST VIEWPORT: Slim top bar: product name left, ES/EN switch right. Centered 560px card: H1, one-line subtitle, full-width URL input with autofocus, QR area (260px, empty state until a valid link), then two equal buttons: "Descargar PNG" (primary, blue) and "Copiar imagen" (secondary). Keyboard hints under the buttons. Privacy line under the card.
FORM: canon (category standard), chosen by the user over the dealt directions; Raycast/Arc as the craft bar. seed:322b3a48dcc930b9
Signature interaction: global ⌘V/Ctrl+V pastes into the field from anywhere; the QR resolves with a 180ms blur-to-sharp settle; ⌘S downloads and Enter (in the field) copies, each with inline button feedback (check icon + "Descargado" / "Copiado") and a flash of the matching keycap hint, instead of toasts; Esc clears. ⌘⇧C was dropped after the finish review: it is the browser's inspect-element shortcut in Chrome and Firefox.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
