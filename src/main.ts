import QRCode from 'qrcode';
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
const canReadClipboard = !!navigator.clipboard?.readText && matchMedia('(pointer: coarse)').matches;

let lang: Lang = detectLang();
let current: { url: string; host: string } | null = null;
let pendingTimer = 0;
const doneTimers = new Map<HTMLButtonElement, number>();
let lastActionMsg: (() => string) | null = null;
let lastHint: (() => string) | null = null;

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
      qrCode.classList.remove('settle');
      void qrCode.offsetWidth; // restart the settle animation
      qrCode.classList.add('settle');
    }
    setReady(true);
    setHint(parsed.addedScheme ? () => t(lang).hintScheme(parsed.url) : null);
  } catch {
    setHint(() => t(lang).errTooLong, true);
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

async function download(): Promise<void> {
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
  flashKey('download');
  announce(t(lang).statusDownloaded);
}

async function copy(): Promise<void> {
  const target = liveTarget();
  if (!target) return;
  if (!('ClipboardItem' in window) || !navigator.clipboard?.write) {
    setActionMsg(() => t(lang).errCopy);
    return;
  }
  try {
    // Hand the promise to ClipboardItem synchronously so Safari keeps the user gesture.
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob(target.url) })]);
    showDone(copyBtn, 'copied', 'copy');
    flashKey('copy');
    announce(t(lang).statusCopied);
  } catch {
    setActionMsg(() => t(lang).errCopyFailed);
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

function clearField(): void {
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

input.addEventListener('input', scheduleRender);

clearBtn.addEventListener('click', clearField);

pasteBtn.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    if (!text) return;
    input.value = text.trim();
    render();
  } catch {
    input.focus(); // permission denied: fall back to the native paste menu
  }
});

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.isComposing) {
    e.preventDefault();
    copy();
  }
});

downloadBtn.addEventListener('click', download);
copyBtn.addEventListener('click', copy);

document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((b) => {
  b.addEventListener('click', () => setLang(b.dataset.lang as Lang, true));
});

// Paste from anywhere on the page lands in the field.
document.addEventListener('paste', (e) => {
  if (e.target === input) return;
  const target = e.target as HTMLElement | null;
  if (target?.isContentEditable || target instanceof HTMLTextAreaElement) return;
  const text = e.clipboardData?.getData('text');
  if (!text) return;
  e.preventDefault();
  input.value = text.trim();
  input.focus();
  render();
  flashKey('paste');
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && input.value) {
    clearField();
    return;
  }
  const mod = isMac ? e.metaKey : e.ctrlKey;
  if (mod && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
    e.preventDefault();
    download();
  }
});

input.addEventListener('paste', () => flashKey('paste'));

document.querySelectorAll<HTMLElement>('kbd[data-mod]').forEach((k) => (k.textContent = isMac ? '⌘' : 'Ctrl'));

// Link to the repository when served from GitHub Pages (<user>.github.io/<repo>/).
const source = $<HTMLAnchorElement>('source');
const ghUser = location.hostname.endsWith('.github.io') ? location.hostname.split('.')[0] : '';
const ghRepo = location.pathname.split('/').filter(Boolean)[0];
if (ghUser) source.href = `https://github.com/${ghUser}/${ghRepo || `${ghUser}.github.io`}`;
else source.closest('footer')!.hidden = true;

setLang(lang);
pasteBtn.hidden = !canReadClipboard;
if (input.value) render();
