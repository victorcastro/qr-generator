/**
 * Google Tag Manager, production only. GA4 and any other tags live in the container.
 * Never sends the link the user pastes: only anonymous action events with fixed values.
 * Skipped when the browser asks not to be tracked (Do Not Track / Global Privacy Control).
 */
declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
  interface Navigator {
    globalPrivacyControl?: boolean;
  }
}

const GTM_ID = import.meta.env.VITE_GTM_ID as string | undefined;

const optedOut = (): boolean =>
  navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;

let enabled = false;

export function initAnalytics(): void {
  if (!import.meta.env.PROD || !GTM_ID || optedOut()) return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`;
  document.head.append(s);
  enabled = true;
}

/**
 * Interaction events and their parameters. Values are fixed enums only:
 * never put user content (links, hosts, clipboard text) in here.
 */
export interface Events {
  /** A new QR code settled on screen (fires once the input stops changing). */
  qr_generated: { input_method: InputMethod; scheme_added: 'yes' | 'no' };
  /** The input settled on something that cannot become a QR code. */
  input_error: { reason: 'invalid' | 'too_long' };
  link_paste: { method: 'global_shortcut' | 'field' | 'paste_button' };
  paste_button_error: { reason: 'clipboard_empty' | 'permission_denied' };
  qr_download: { method: 'button' | 'shortcut' };
  qr_copy: { method: 'button' | 'enter' };
  qr_copy_error: { reason: 'unsupported' | 'failed' };
  input_clear: { method: 'button' | 'escape' };
  language_change: { language: string };
  source_click: Record<string, never>;
}

export type InputMethod = 'global_shortcut' | 'field_paste' | 'paste_button' | 'typed';

/** Pushes `{ event, ...params }` to the dataLayer; GTM triggers on the event name. */
export function track<E extends keyof Events>(event: E, params: Events[E]): void {
  if (enabled) window.dataLayer!.push({ event, ...params });
}
