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
const generateBtn = $<HTMLButtonElement>('generate');
const downloadBtn = $<HTMLButtonElement>('download');
const copyBtn = $<HTMLButtonElement>('copy');
const status = $<HTMLParagraphElement>('status');
const pasteBtn = $<HTMLButtonElement>('paste');
const actionMsg = $<HTMLParagraphElement>('action-msg');
const canReadClipboard = typeof navigator.clipboard?.readText === 'function';

let lang: Lang = detectLang();
let current: { url: string; host: string } | null = null;
let generating = false;
const doneTimers = new Map<HTMLButtonElement, number>();
let lastActionMsg: (() => string) | null = null;
let lastHint: (() => string) | null = null;
/** How the current field value got there, for the qr_generated event. */
let inputMethod: InputMethod = 'typed';
let fieldPastePending = false;
const finePointer = matchMedia('(pointer: fine)');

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

/** One primary action at a time: Generate first, then Download and Copy. */
function setReady(ready: boolean): void {
  generateBtn.hidden = ready;
  generateBtn.disabled = !input.value.trim();
  downloadBtn.hidden = copyBtn.hidden = !ready;
}

function showEmpty(): void {
  current = null;
  qrBox.dataset.state = 'empty';
  qrCode.innerHTML = '';
  setReady(false);
}

/** The generated code, only while the field still holds the link it was made from. */
function liveTarget(): { url: string; host: string } | null {
  const p = parse(input.value);
  return p.kind === 'ok' && current?.url === p.url ? current : null;
}

/** The field changed: drop a code or error that no longer matches. Never generates. */
function refresh(): void {
  clearBtn.hidden = !input.value;
  pasteBtn.hidden = !!input.value || !canReadClipboard;
  setActionMsg(null);
  if (liveTarget()) return;
  setHint(null);
  showEmpty();
}

/** A pasted link is a clear request: generate it right away when it is valid. */
function generateIfPasted(): void {
  if (parse(input.value).kind === 'ok' && !liveTarget()) generate('paste');
}

/** Make the code. Runs on paste, or when the visitor asks for it. */
async function generate(method: 'button' | 'enter' | 'shortcut' | 'paste'): Promise<void> {
  const parsed = parse(input.value);
  if (parsed.kind === 'empty' || generating) return;
  if (parsed.kind === 'invalid') {
    showEmpty();
    setHint(() => t(lang).errInvalid, true);
    qrBox.dataset.state = 'error';
    track('input_error', { reason: 'invalid' });
    input.focus();
    return;
  }

  generating = true;
  try {
    const svg = await QRCode.toString(parsed.url, { ...QR_OPTS, margin: 0, type: 'svg', color: { dark: '#000000', light: '#00000000' } });
    // Ignore the result if the field changed while rendering.
    const now = parse(input.value);
    if (now.kind !== 'ok' || now.url !== parsed.url) return;
    current = { url: parsed.url, host: parsed.host };
    qrCode.innerHTML = svg;
    qrCode.setAttribute('aria-label', t(lang).qrAlt(parsed.host));
    qrBox.dataset.state = 'ready';
    qrCode.classList.remove('settle');
    void qrCode.offsetWidth; // restart the settle animation
    qrCode.classList.add('settle');
    setReady(true);
    setHint(parsed.addedScheme ? () => t(lang).hintScheme(parsed.url) : null);
    track('qr_generated', { method, input_method: inputMethod, scheme_added: parsed.addedScheme ? 'yes' : 'no' });
    announce(t(lang).statusGenerated);
    // Keyboard users stay in the field (Enter now copies); touch users get the keyboard out of the way.
    if (finePointer.matches) input.focus();
    else input.blur();
  } catch {
    showEmpty();
    setHint(() => t(lang).errTooLong, true);
    qrBox.dataset.state = 'error';
    track('input_error', { reason: 'too_long' });
  } finally {
    generating = false;
  }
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
  inputMethod = 'typed';
  input.value = '';
  refresh();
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
  const pasted = fieldPastePending;
  inputMethod = pasted ? 'field_paste' : 'typed';
  fieldPastePending = false;
  refresh();
  if (pasted) generateIfPasted();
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
    refresh();
    flashKey('paste');
    track('link_paste', { method: 'paste_button' });
    generateIfPasted();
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
    if (e.repeat) return;
    if (liveTarget()) copy('enter');
    else generate('enter');
  }
});

generateBtn.addEventListener('click', () => generate('button'));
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
  refresh();
  flashKey('paste');
  track('link_paste', { method: 'global_shortcut' });
  generateIfPasted();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && input.value) {
    clearField('escape');
    return;
  }
  const mod = isMac ? e.metaKey : e.ctrlKey;
  if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (liveTarget()) download('shortcut');
    else generate('shortcut');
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
refresh();
