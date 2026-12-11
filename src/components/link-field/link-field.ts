/**
 * The link field: input, the buttons inside it (Paste, Clear, Generate) and its hint line.
 * It owns its markup, styles and which button shows. What to do with a link is the page's job.
 *
 * Texts use data-i18n, so call applyStatic() after creating it.
 */
import './link-field.css';

export interface LinkFieldEvents {
  /** The value changed by hand; `pasted` when it came from the browser's own paste. */
  onInput(pasted: boolean): void;
  /** The browser pasted into the input (fires before onInput). */
  onNativePaste(): void;
  /** The Paste button put clipboard text in the field. */
  onButtonPaste(): void;
  /** The Paste button could not get any text. */
  onButtonPasteError(reason: 'clipboard_empty' | 'permission_denied'): void;
  onGenerate(): void;
  onEnter(): void;
  onClear(): void;
}

export interface LinkField {
  readonly input: HTMLInputElement;
  /** Setting it updates the buttons; it does not fire onInput. */
  value: string;
  /** Whether the value already has its code: hides Generate. */
  setHasCode(hasCode: boolean): void;
  setHint(text: string, isError?: boolean): void;
}

const TEMPLATE = `
  <div class="field">
    <label for="url" class="sr-only" data-i18n="inputLabel">Link</label>
    <input id="url" type="url" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"
      data-i18n-attr="placeholder:placeholder" aria-describedby="hint" />
    <div class="field-actions">
      <button type="button" class="paste-btn" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="3" width="8" height="4" rx="1"/><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/></svg>
        <span data-i18n="paste"></span>
      </button>
      <button type="button" class="clear" hidden data-i18n-attr="aria-label:clear">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
      <button type="button" class="generate-btn" data-i18n="generate" hidden></button>
    </div>
  </div>
  <p class="hint" id="hint" aria-live="polite"></p>
`;

export function createLinkField(root: HTMLElement, events: LinkFieldEvents): LinkField {
  root.innerHTML = TEMPLATE;
  const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const input = $<HTMLInputElement>('input');
  const actions = $('.field-actions');
  const pasteBtn = $<HTMLButtonElement>('.paste-btn');
  const clearBtn = $<HTMLButtonElement>('.clear');
  const generateBtn = $<HTMLButtonElement>('.generate-btn');
  const hint = $('.hint');
  const canReadClipboard = typeof navigator.clipboard?.readText === 'function';

  let hasCode = false;
  let nativePastePending = false;

  /** Empty: Paste. With a link and no code: Clear and Generate. With its code: Clear. */
  function update(): void {
    pasteBtn.hidden = !!input.value || !canReadClipboard;
    clearBtn.hidden = !input.value;
    generateBtn.hidden = hasCode || !input.value.trim();
  }

  input.addEventListener('paste', () => {
    nativePastePending = true;
    events.onNativePaste();
  });

  input.addEventListener('input', () => {
    const pasted = nativePastePending;
    nativePastePending = false;
    update();
    events.onInput(pasted);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    if (!e.repeat) events.onEnter();
  });

  pasteBtn.addEventListener('click', async () => {
    let text: string;
    try {
      text = (await navigator.clipboard.readText()).trim();
    } catch {
      events.onButtonPasteError('permission_denied');
      input.focus();
      return;
    }
    if (text) {
      input.value = text;
      update();
    }
    input.focus();
    if (text) events.onButtonPaste();
    else events.onButtonPasteError('clipboard_empty');
  });

  clearBtn.addEventListener('click', () => events.onClear());
  generateBtn.addEventListener('click', () => events.onGenerate());

  // The text never runs under the buttons inside the field, whatever their width or language.
  new ResizeObserver(() => (input.style.paddingRight = `${actions.offsetWidth + 14}px`)).observe(actions);

  update();
  input.focus();

  return {
    input,
    get value() {
      return input.value;
    },
    set value(next: string) {
      input.value = next;
      update();
    },
    setHasCode(next) {
      hasCode = next;
      update();
    },
    setHint(text, isError = false) {
      hint.textContent = text;
      hint.classList.toggle('is-error', isError);
      input.setAttribute('aria-invalid', String(isError));
    },
  };
}
