import QRCode from 'qrcode';
import { analyticsAvailable, initAnalytics, track, type InputMethod } from './analytics';
import { clearAnalyticsCookies, readConsent, saveConsent, type Consent } from './consent';
import { needsConsent } from './region';
import { applyStatic, detectLang, saveLang, t, type Lang } from './i18n';

const EXPORT_SIZE = 1024;
const QR_OPTS = { errorCorrectionLevel: 'M', margin: 4 } as const;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = $<HTMLInputElement>('url');
const clearBtn = $<HTMLButtonElement>('clear');
const hint = $<HTMLParagraphElement>('hint');
const qrBox = $<HTMLDivElement>('qr');
const qrCode = $<HTMLDivElement>('qr-code');
const downloadBtn = $<HTMLButtonElement>('download');
const copyBtn = $<HTMLButtonElement>('copy');
const status = $<HTMLParagraphElement>('status');
const pasteBtn = $<HTMLButtonElement>('paste');
const actionMsg = $<HTMLParagraphElement>('action-msg');
const canReadClipboard = typeof navigator.clipboard?.readText === 'function';

let lang: Lang = detectLang();
let current: { url: string; host: string } | null = null;
let pendingTimer = 0;
const doneTimers = new Map<HTMLButtonElement, number>();
let lastActionMsg: (() => string) | null = null;
let lastHint: (() => string) | null = null;
/** How the current field value got there, for the qr_generated event. */
let inputMethod: InputMethod = 'typed';
let fieldPastePending = false;
let settleTimer = 0;
const SETTLE_MS = 1200;

/** Report the field's outcome once it stops changing, so typing doesn't spam events. */
function trackWhenSettled(fire: () => void): void {
  window.clearTimeout(settleTimer);
  settleTimer = window.setTimeout(fire, SETTLE_MS);
}

/* ---------- Input normalisation ---------- */

type Parsed =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'ok'; url: string; host: string; addedScheme: boolean };

function parse(raw: string): Parsed {
  const value = raw.trim();
  if (!value) return { kind: 'empty' };
  if (/\s/.test(value)) return { kind: 'invalid' };

  const hasScheme = /^[a-z][a-z\d+.-]*:/i.test(value) && !/^[^:/]+:\d/.test(value);
  if (hasScheme) {
    try {
      const u = new URL(value);
      if ((u.protocol === 'http:' || u.protocol === 'https:') && !u.hostname) return { kind: 'invalid' };
      return { kind: 'ok', url: value, host: u.hostname || u.protocol.replace(':', ''), addedScheme: false };
    } catch {
      return { kind: 'invalid' };
    }
  }

  try {
    const u = new URL(`https://${value}`);
    const okHost = u.hostname.includes('.') || u.hostname === 'localhost';
    if (!okHost || u.hostname.startsWith('.') || u.hostname.endsWith('.')) return { kind: 'invalid' };
    return { kind: 'ok', url: `https://${value}`, host: u.hostname, addedScheme: true };
  } catch {
    return { kind: 'invalid' };
  }
}

/* ---------- Rendering ---------- */

function setHint(fn: (() => string) | null, isError = false): void {
  lastHint = fn;
  hint.textContent = fn ? fn() : '';
  hint.classList.toggle('is-error', isError);
  input.setAttribute('aria-invalid', String(isError));
}

function setReady(ready: boolean): void {
  downloadBtn.disabled = !ready;
  copyBtn.disabled = !ready;
}

function showEmpty(): void {
  current = null;
  qrBox.dataset.state = 'empty';
  qrCode.innerHTML = '';
  setReady(false);
}

async function render(): Promise<void> {
  const parsed = parse(input.value);
  clearBtn.hidden = !input.value;
  pasteBtn.hidden = !!input.value || !canReadClipboard;
  setActionMsg(null);

  if (parsed.kind === 'empty') {
    setHint(null);
    showEmpty();
    return;
  }
  if (parsed.kind === 'invalid') {
    setHint(() => t(lang).errInvalid, true);
    trackWhenSettled(() => track('input_error', { reason: 'invalid' }));
    showEmpty();
    qrBox.dataset.state = 'error';
    return;
  }

  try {
    const svg = await QRCode.toString(parsed.url, { ...QR_OPTS, margin: 0, type: 'svg', color: { dark: '#000000', light: '#00000000' } });
    // Ignore stale results if the field changed while rendering.
    if (parse(input.value).kind !== 'ok' || (parse(input.value) as { url: string }).url !== parsed.url) return;
    const isNew = current?.url !== parsed.url;
    current = { url: parsed.url, host: parsed.host };
    qrCode.innerHTML = svg;
    qrCode.setAttribute('aria-label', t(lang).qrAlt(parsed.host));
    qrBox.dataset.state = 'ready';
    if (isNew) {
      const method = inputMethod;
      const scheme_added = parsed.addedScheme ? 'yes' : 'no';
      trackWhenSettled(() => track('qr_generated', { input_method: method, scheme_added }));
      qrCode.classList.remove('settle');
      void qrCode.offsetWidth; // restart the settle animation
      qrCode.classList.add('settle');
    }
    setReady(true);
    setHint(parsed.addedScheme ? () => t(lang).hintScheme(parsed.url) : null);
  } catch {
    setHint(() => t(lang).errTooLong, true);
    trackWhenSettled(() => track('input_error', { reason: 'too_long' }));
    showEmpty();
    qrBox.dataset.state = 'error';
  }
}

function scheduleRender(): void {
  window.clearTimeout(pendingTimer);
  pendingTimer = window.setTimeout(render, 90);
}

/* ---------- Export ---------- */

function pngBlob(url: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  return QRCode.toCanvas(canvas, url, { ...QR_OPTS, width: EXPORT_SIZE }).then(
    () =>
      new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png'),
      ),
  );
}

function fileName(host: string): string {
  const safe = host.replace(/^www\./, '').replace(/[^a-z\d.-]+/gi, '-').slice(0, 60) || 'link';
  return `qr-${safe}.png`;
}

/**
 * What the field holds right now. Read synchronously so an action fired inside
 * the render debounce never exports the previous code (and Safari keeps the gesture).
 */
function liveTarget(): { url: string; host: string } | null {
  const p = parse(input.value);
  if (p.kind !== 'ok') return null;
  if (current?.url !== p.url) {
    window.clearTimeout(pendingTimer);
    render();
  }
  return { url: p.url, host: p.host };
}

async function download(method: 'button' | 'shortcut'): Promise<void> {
  const target = liveTarget();
  if (!target) return;
  let blob: Blob;
  try {
    blob = await pngBlob(target.url);
  } catch {
    return; // too long to encode: the field's hint already explains it
  }
  const href = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href, download: fileName(target.host) });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
  showDone(downloadBtn, 'downloaded', 'download');
  track('qr_download', { method });
  flashKey('download');
  announce(t(lang).statusDownloaded);
}

async function copy(method: 'button' | 'enter'): Promise<void> {
  const target = liveTarget();
  if (!target) return;
  if (!('ClipboardItem' in window) || !navigator.clipboard?.write) {
    setActionMsg(() => t(lang).errCopy);
    track('qr_copy_error', { reason: 'unsupported' });
    return;
  }
  try {
    // Hand the promise to ClipboardItem synchronously so Safari keeps the user gesture.
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob(target.url) })]);
    showDone(copyBtn, 'copied', 'copy');
    track('qr_copy', { method });
    flashKey('copy');
    announce(t(lang).statusCopied);
  } catch {
    setActionMsg(() => t(lang).errCopyFailed);
    track('qr_copy_error', { reason: 'failed' });
  }
}

/** Inline confirmation on the button itself: check icon + past-tense label, then back. */
function showDone(btn: HTMLButtonElement, doneKey: 'copied' | 'downloaded', idleKey: 'copy' | 'download'): void {
  const label = btn.querySelector<HTMLElement>('.label')!;
  btn.classList.add('is-done');
  label.dataset.i18n = doneKey;
  label.textContent = t(lang)[doneKey];
  window.clearTimeout(doneTimers.get(btn));
  doneTimers.set(
    btn,
    window.setTimeout(() => {
      btn.classList.remove('is-done');
      label.dataset.i18n = idleKey;
      label.textContent = t(lang)[idleKey];
    }, 1600),
  );
}

/** Light up the matching keycap hint so the row confirms what just happened. */
function flashKey(name: string): void {
  const li = document.querySelector<HTMLElement>(`.shortcuts [data-k="${name}"]`);
  if (!li) return;
  li.classList.remove('flash');
  void li.offsetWidth;
  li.classList.add('flash');
}

function setActionMsg(fn: (() => string) | null): void {
  lastActionMsg = fn;
  actionMsg.textContent = fn ? fn() : '';
}

function clearField(method: 'button' | 'escape'): void {
  track('input_clear', { method });
  window.clearTimeout(settleTimer);
  inputMethod = 'typed';
  input.value = '';
  render();
  input.focus();
  flashKey('clear');
}

function announce(msg: string): void {
  status.textContent = '';
  requestAnimationFrame(() => (status.textContent = msg));
}

/* ---------- Language ---------- */

function setLang(next: Lang, persist = false): void {
  lang = next;
  if (persist) saveLang(next);
  applyStatic(next);
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.lang === next));
  });
  if (current) qrCode.setAttribute('aria-label', t(lang).qrAlt(current.host));
  if (lastHint) hint.textContent = lastHint();
  if (lastActionMsg) actionMsg.textContent = lastActionMsg();
}

/* ---------- Wiring ---------- */

input.addEventListener('input', () => {
  inputMethod = fieldPastePending ? 'field_paste' : 'typed';
  fieldPastePending = false;
  scheduleRender();
});

clearBtn.addEventListener('click', () => clearField('button'));

pasteBtn.addEventListener('click', async () => {
  try {
    const text = (await navigator.clipboard.readText()).trim();
    if (!text) {
      setHint(() => t(lang).hintClipboardEmpty);
      track('paste_button_error', { reason: 'clipboard_empty' });
      input.focus();
      return;
    }
    inputMethod = 'paste_button';
    input.value = text;
    input.focus();
    render();
    flashKey('paste');
    track('link_paste', { method: 'paste_button' });
  } catch {
    // Permission denied or unsupported: point to the native paste instead.
    setHint(() => t(lang).hintPasteDenied(isMac ? '⌘V' : 'Ctrl+V'));
    track('paste_button_error', { reason: 'permission_denied' });
    input.focus();
  }
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    copy('enter');
  }
});

downloadBtn.addEventListener('click', () => download('button'));
copyBtn.addEventListener('click', () => copy('button'));

document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
  b.addEventListener('click', () => {
    setLang(b.dataset.lang as Lang, true);
    track('language_change', { language: b.dataset.lang! });
  });
});

// Paste from anywhere on the page lands in the field.
document.addEventListener('paste', (e) => {
  if (e.target === input) return;
  const target = e.target as HTMLElement | null;
  if (target?.isContentEditable || target instanceof HTMLTextAreaElement) return;
  const text = e.clipboardData?.getData('text');
  if (!text) return;
  e.preventDefault();
  inputMethod = 'global_shortcut';
  input.value = text.trim();
  input.focus();
  render();
  flashKey('paste');
  track('link_paste', { method: 'global_shortcut' });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && input.value) {
    clearField('escape');
    return;
  }
  const mod = isMac ? e.metaKey : e.ctrlKey;
  if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
    e.preventDefault();
    download('shortcut');
  }
});

input.addEventListener('paste', () => {
  fieldPastePending = true;
  flashKey('paste');
  track('link_paste', { method: 'field' });
});

document.querySelectorAll<HTMLElement>('kbd[data-mod]').forEach((k) => (k.textContent = isMac ? '⌘' : 'Ctrl'));

// Link to the repository when served from GitHub Pages (<user>.github.io/<repo>/).
const source = $<HTMLAnchorElement>('source');
const ghUser = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
const ghRepo = location.pathname.split('/').filter(Boolean)[0];
source.addEventListener('click', () => track('source_click', {}));
if (ghUser) source.href = `https://github.com/${ghUser}/${ghRepo || `${ghUser}.github.io`}`;
else source.hidden = true;

/* ---------- Cookie consent ---------- */

const banner = $<HTMLElement>('consent');
const cookieSettings = $<HTMLButtonElement>('cookie-settings');

/** Outside the regions that require consent, analytics is on until the visitor rejects it. */
function analyticsAllowed(): boolean {
  const choice = readConsent();
  return choice ? choice === 'granted' : !needsConsent();
}

function decide(value: Consent): void {
  const wasOn = analyticsAllowed();
  saveConsent(value);
  banner.hidden = true;
  if (value === 'granted') {
    initAnalytics();
  } else if (wasOn) {
    // Withdrawal: drop the cookies and reload so the tag manager is gone.
    clearAnalyticsCookies();
    location.reload();
  }
}

$('consent-accept').addEventListener('click', () => decide('granted'));
$('consent-reject').addEventListener('click', () => decide('denied'));
cookieSettings.addEventListener('click', () => {
  banner.hidden = false;
  $('consent-reject').focus();
});

if (analyticsAvailable()) {
  if (analyticsAllowed()) initAnalytics();
  banner.hidden = readConsent() !== null || !needsConsent();
} else {
  cookieSettings.hidden = true;
}
setLang(lang);
pasteBtn.hidden = !canReadClipboard;
if (input.value) render();
