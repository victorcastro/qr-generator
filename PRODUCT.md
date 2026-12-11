# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + TypeScript, built by a GitHub Actions workflow and deployed to GitHub Pages from a public repository. Static output only: no server, no backend.

## Users

The general public: anyone who has a link and needs a QR code for it right now, for a slide, a poster, a menu, a message. They arrive with a URL on their clipboard, want the image within seconds, and leave. No accounts, no onboarding.

## Product Purpose

Paste a link and get a QR code you can download as a PNG or copy as an image to paste anywhere. Success means going from pasting to having the image in hand in a few seconds, with a code that scans reliably.

## Positioning

A free, open-source generator that runs entirely in the browser. The link never leaves the device: no tracking, no redirect shorteners, no ads, no expiring "dynamic" codes. The public repository lets anyone check that.

## Capabilities and Constraints

- Input: a URL (text field, paste-first).
- Output: a QR code shown in the page, **Download PNG** and **Copy image** (Clipboard API, with a fallback where it is unsupported).
- v1 scope is deliberately limited to these. Undecided for later: SVG export, size/color controls, arbitrary text.
- QR generation is client-side and has no third-party network calls at runtime.
- Interface in Spanish and English: detect the browser language and allow switching.
- Hosted under a GitHub Pages project path (assets must resolve under a base path).

## Brand Commitments

Working name follows the repository: `qr-generator`. No final product name, logo or voice is defined yet.

## Evidence on Hand

None. Do not invent usage numbers, testimonials or user counts.

## Product Principles

1. Pasting is the whole interface: the QR appears without extra steps.
2. Private by construction: everything happens locally, and saying so is a claim the code proves.
3. The output is the product: the code must scan reliably and come out crisp at a usable resolution.
4. Nothing to learn or sign up for: free, no account, no ads.
