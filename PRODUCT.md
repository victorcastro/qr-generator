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

A free, open-source generator that runs entirely in the browser. The link never leaves the device: no redirect shorteners, no ads, no expiring "dynamic" codes. The public repository lets anyone check that.

Analytics (decided 2026-12-11): Google Tag Manager loads Google Analytics 4, which counts visits and anonymous action events only, and in the EU, EEA and UK only after the visitor accepts the cookie banner; elsewhere it is on by default. Region comes from the device time zone. It must never receive the pasted link or its host, ad signals stay off, and it is skipped under Do Not Track / Global Privacy Control.

## Capabilities and Constraints

- Input: a URL (text field, paste-first).
- Output: a QR code shown in the page, **Download PNG** and **Copy image** (Clipboard API, with a fallback where it is unsupported).
- v1 scope is deliberately limited to these. Undecided for later: SVG export, size/color controls, arbitrary text.
- QR generation is client-side; the only third-party runtime call is Google Tag Manager (production build only), which never carries user content.
- Interface in Spanish and English: detect the browser language and allow switching.
- Hosted under a GitHub Pages project path (assets must resolve under a base path).

## Brand Commitments

Working name follows the repository: `qr-generator`. No final product name, logo or voice is defined yet.

## Evidence on Hand

None. Do not invent usage numbers, testimonials or user counts.

## Product Principles

1. Pasting is the shortest path: a valid pasted link generates at once. Typed links wait for Generate or Enter, so each generation can be counted.
2. Private by construction: the link never leaves the device, and saying so is a claim the code proves. Analytics counts actions, never content.
3. The output is the product: the code must scan reliably and come out crisp at a usable resolution.
4. Nothing to learn or sign up for: free, no account, no ads.
