---
name: qr-generator
description: Paste a link, get a QR code. One centered card, generated locally, keyboard-first.
colors:
  bg: "#f9fafb"
  surface: "#ffffff"
  surface-2: "#f3f4f6"
  line: "#e5e7eb"
  line-strong: "#d1d5db"
  text: "#111827"
  muted: "#5b6270"
  faint: "#676d79"
  accent: "#2563eb"
  accent-hover: "#1d4ed8"
  accent-text: "#ffffff"
  accent-soft: "rgb(37 99 235 / 0.14)"
  danger: "#c2261b"
  success: "#15803d"
  qr-paper: "#ffffff"
  bg-dark: "#0b0d12"
  surface-dark: "#12151c"
  surface-2-dark: "#1a1e27"
  line-dark: "#232834"
  line-strong-dark: "#323846"
  text-dark: "#eef0f4"
  muted-dark: "#a1a7b3"
  faint-dark: "#8b92a0"
  accent-dark: "#4f8bff"
  accent-hover-dark: "#6b9dff"
  accent-text-dark: "#0b0d12"
  accent-soft-dark: "rgb(79 139 255 / 0.2)"
  danger-dark: "#ff6b5f"
  success-dark: "#4ade80"
typography:
  headline:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "24px"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  input:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "16px"
    fontWeight: 400
  label:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "14px"
    fontWeight: 600
  small:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "20px"
  micro:
    fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.02em"
  keycap:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1
rounded:
  card: "16px"
  frame: "12px"
  control: "10px"
  segment: "8px"
  nested: "7px"
  segment-item: "6px"
  keycap: "5px"
spacing:
  hair: "2px"
  xs: "6px"
  sm: "8px"
  gap: "10px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  card: "36px"
components:
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "36px"
    width: "560px"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.surface-2}"
  input-url:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.input}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "46px"
  segmented-control:
    backgroundColor: "{colors.surface-2}"
    rounded: "{rounded.segment}"
    padding: "2px"
  segmented-item-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    typography: "{typography.micro}"
    rounded: "{rounded.segment-item}"
    padding: "3px 9px"
  keycap:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.muted}"
    typography: "{typography.keycap}"
    rounded: "{rounded.keycap}"
    padding: "0 5px"
    height: "20px"
  qr-frame:
    backgroundColor: "{colors.qr-paper}"
    rounded: "{rounded.frame}"
    width: "260px"
---

# Design System: qr-generator

## Overview

**Creative North Star: "One Card, One Job"**

The category standard, executed with a native-app craft bar (Raycast, Arc). A cool gray ground, a single white card with a hairline and a soft ambient shadow, and everything the visitor needs inside it: one field, one code, Generate inside the field, Download and Copy below. Nothing lives outside the card except a slim top bar, a one-line privacy statement, and a footer link. Density is compact and calm; the interface reads like a well-made system utility, not a web page.

Personality comes from behavior, not decoration. The code settles in from a soft blur in 180ms, pressed buttons give under the finger (scale 0.98), success swaps an icon for a check in place, and keyboard shortcuts are shown as real keycaps that flash when used. There are no toasts, no modals, no settings panels, no illustration. Light and dark modes are both first-class and follow the operating system.

**Key Characteristics:**
- One centered card (max 560px) on a neutral cool ground, top-anchored so it never jumps.
- System UI type throughout; hierarchy by weight and size, never by a second family.
- One blue accent, reserved for the primary action, focus, selection and caret.
- Hairline borders plus one soft ambient shadow; no hard edges, no offset blocks.
- Feedback lives inside the element that triggered it.

## Colors

A Tailwind-adjacent cool gray neutral scale with one saturated blue; dark mode is a full parallel palette, not an inversion.

### Primary
- **Action Blue** (`accent`; dark `accent-dark`): the primary button fill, the 2px focus outline, the 3px input focus halo (via `accent-soft`), text selection, the text caret, and the keycap flash. Nowhere else.
- **Pressed Blue** (`accent-hover`; dark `accent-hover-dark`): primary button hover. Darker in light mode, lighter in dark mode.
- **Blue Wash** (`accent-soft`; dark `accent-soft-dark`): translucent accent for focus halos, selection and keycap flash backgrounds.

### Neutral
- **Cool Paper** (`bg`; dark `bg-dark`): page ground and `theme-color`.
- **Card White** (`surface`; dark `surface-dark`): the card, inputs, secondary buttons, the active language segment.
- **Sunken Gray** (`surface-2`; dark `surface-2-dark`): secondary-button hover, segmented-control track, keycaps, the empty QR well, the paste button.
- **Hairline** (`line`; dark `line-dark`): card border, keycap border, ready-QR border.
- **Strong Hairline** (`line-strong`; dark `line-strong-dark`): input and button borders, the dashed empty-QR outline, footer link underline.
- **Ink** (`text`; dark `text-dark`): primary text and the brand mark.
- **Muted** (`muted`; dark `muted-dark`): subtitle, hints, privacy line, inactive language segment, footer link.
- **Faint** (`faint`; dark `faint-dark`): placeholder, field icon, empty-state copy, shortcut legends, input hover border.

### Status
- **Signal Red** (`danger`; dark `danger-dark`): invalid input border and its 18% halo, error hint, action error message.
- **Done Green** (`success`; dark `success-dark`): text and check icon of a secondary button after a successful action.

### Named Rules
**The One Blue Rule.** The accent marks exactly one action per view (the primary button) plus focus, selection and caret. Secondary actions stay neutral even when they are equally important.

**The White Paper Rule.** A rendered QR code always sits on literal white (`qr-paper`), in both modes, so it scans. This is the one color that does not follow the theme.

## Typography

**Body Font:** system-ui (with -apple-system, Segoe UI, Roboto, Helvetica Neue, sans-serif)

**Character:** The platform's own UI face, so the tool feels native on every OS. Hierarchy comes from weight (400 / 500 / 600 / 650) and a tight size range (11px to 24px), with slight negative tracking on the heading.

### Hierarchy
- **Headline** (650, 24px, 1.2, -0.02em, balanced wrap): the single H1 in the card. This is the largest type in the system; there is no display role.
- **Body** (400, 15px, 1.5): the base size; subtitle in `muted`.
- **Input** (400, 16px): the URL field; 16px prevents iOS zoom on focus.
- **Label** (600, 14px): buttons, the paste button, the brand name (with -0.005em).
- **Small** (400, 13px, 20px line): hints, error messages, empty-state copy, privacy line, footer.
- **Micro** (600, 12px, 0.02em): language segments; shortcut legends use 12px at 400.
- **Keycap** (500, 11px, 1): keyboard hints only.

### Named Rules
**The Weight Not Family Rule.** One family carries everything. Step hierarchy with weight and the 11 to 24px ramp, never a second typeface or color.

## Layout

A vertical flex column filling the dynamic viewport: top bar, stage, footer. The top bar spreads brand and language switch with `16px` vertical and `clamp(16px, 4vw, 32px)` horizontal padding. The stage centers a full-width card capped at 560px, top-anchored with `clamp(16px, 10vh, 112px)` above it so hint wrapping never shifts the card. Inside the card, content flows top to bottom: headline, subtitle (6px / 24px margins), field, a reserved 20px hint line, the QR well (`min(100%, 260px)` square, 12px / 24px margins), a two-column action grid with a 10px gap, then keyboard hints 16px below.

Spacing rhythm is small and even: 2, 6, 8, 10, 16, 24, 32, with 36px card padding. Responsive behavior: under 480px the card padding drops to 24px; under 380px the actions stack to one column; on touch or no-hover devices the keyboard hints are hidden entirely.

**The Reserved Line Rule.** Space for transient messages (hint, action message) is reserved or collapses only when empty, so status changes never move the code or the buttons.

## Elevation & Depth

Hybrid and quiet: tonal layering (sunken `surface-2`, raised `surface`) does most of the work, and exactly one ambient shadow lifts the card off the ground. The shadow is a near-invisible 1px contact plus a wide, negatively spread blur, so it reads as softness, not as an edge. Dark mode deepens the same shadow rather than inventing glows.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 1px 2px rgb(17 24 39 / 0.04), 0 8px 24px -12px rgb(17 24 39 / 0.12)`; dark `0 1px 2px rgb(0 0 0 / 0.3), 0 12px 32px -16px rgb(0 0 0 / 0.6)`): the card only.
- **Segment lift** (`box-shadow: 0 1px 2px rgb(0 0 0 / 0.08)`): the active segment inside the language switch.
- **Focus halo** (`box-shadow: 0 0 0 3px` `accent-soft`): input focus; the danger variant mixes `danger` at 18%.

### Named Rules
**The One Lift Rule.** Only the card casts a real shadow. Everything inside it is flat, separated by hairlines and tonal steps.

## Shapes

Soft, concentric rounding. The card is 16px, the QR frame 12px, controls 10px. Elements nested inside a rounded container take the outer radius minus their inset: the clear and paste buttons sit 7px inside the 10px field at 7px radius; the 6px segments sit 2px inside the 8px language track. Keycaps are 5px with a 2px bottom border that reads as a physical key. Borders are 1px hairlines throughout; the only dashed stroke is the 1.5px empty-QR outline, which signals "nothing here yet". Icons are 24-unit line SVGs, 1.75 stroke, round caps and joins, sized 14 to 28px.

**The Concentric Corners Rule.** A nested element's radius equals its container's radius minus the inset between them.

## Components

### Buttons
Compact and physical: they give under the press and answer in place.
- **Shape:** gently rounded (`control`, 10px), 44px tall, 14px horizontal padding, 8px icon gap, 18px icon.
- **Primary:** `accent` fill and border, `accent-text` label, Label type. One per view.
- **Secondary:** `surface` fill, `line-strong` border, `text` label; hovers to `surface-2`.
- **Hover / Active / Focus:** 120ms color transitions; `scale(0.98)` on press with `ease-out`; global 2px `accent` focus outline at 2px offset.
- **Done state:** the idle icon swaps to a check that pops in (260ms, from scale 0.6) and the label changes to the past tense; a secondary button turns `success`.
- **Disabled:** 45% opacity, not-allowed cursor.

### Inputs / Fields
- **Style:** 46px tall, `line-strong` 1px border, `control` radius, `surface` fill, no leading icon; a trailing slot holds the paste button, or the clear button plus the accent Generate button.
- **Hover:** border to `faint`.
- **Focus:** border to `accent` plus a 3px `accent-soft` halo; the default outline is replaced, not removed without substitute.
- **Error:** `danger` border, an 18% danger halo on focus, and a `danger` hint line beneath.

### Navigation
- **Top bar:** brand mark (20px line QR glyph in `text`) and name at 14px / 600 left; a segmented ES/EN control right.
- **Segmented control:** `surface-2` track, 1px `line` border, 2px padding and gap; inactive segments `muted`, hover to `text`; the active segment is `surface` with the segment lift.

### Cards / Containers
- **Corner Style:** `card` (16px).
- **Background:** `surface` with a 1px `line` border.
- **Shadow Strategy:** card lift (see Elevation & Depth).
- **Internal Padding:** 36px, 24px under 480px.

### QR Frame (signature)
A square well, `min(100%, 260px)`, `frame` radius. Empty or error: 1.5px dashed `line-strong` on `surface-2`, with a 28px line icon and a 13px `faint` caption. Ready: literal white with a `line` hairline, the code at 84% of the frame, rendered crisp-edged. Each new code settles in over 180ms from `blur(6px)`, 0.35 opacity and `scale(0.97)`.

### Keyboard Hints (signature)
A centered row of keycap plus legend pairs below the actions, 12px `faint` legends. Keycaps: 20px tall, min 20px wide, `surface-2`, `line` border with a 2px bottom edge, `keycap` radius, 11px / 500 `muted`. When a shortcut fires, its keycap flashes `accent-soft` with an `accent` border and its legend flashes to `text` (600ms, `ease-out`). Hidden on touch devices.

## Do's and Don'ts

### Do:
- **Do** keep every task inside the single 560px card; the page around it carries only the top bar, the privacy line and the footer.
- **Do** reserve the accent for the primary action, focus, selection and caret.
- **Do** give feedback in place: swap the icon to a check, change the label, flash the keycap.
- **Do** render the QR on literal white (`qr-paper`) in both color schemes.
- **Do** define every new color in both the light `:root` and the `prefers-color-scheme: dark` override.
- **Do** keep motion short (120ms states, 180 to 260ms entrances, `cubic-bezier(0.16, 1, 0.3, 1)`) and collapse it under `prefers-reduced-motion`.
- **Do** nest radii concentrically (outer radius minus inset).

### Don't:
- **Don't** add toasts, modals, settings panels or extra screens; the contract refuses them.
- **Don't** generate while the visitor types; typed links use the Generate button or Enter, and a valid pasted link generates at once (decided 2026-12-11, so each generation is a deliberate, countable action).
- **Don't** introduce a second accent or color a secondary action blue.
- **Don't** add shadows inside the card beyond the segment lift and focus halos.
- **Don't** let status text shift the layout; reserve its line.
