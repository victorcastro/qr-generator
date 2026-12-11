export type Lang = 'es' | 'en';

const strings = {
  es: {
    docTitle: 'Generador de QR: pega un link, descarga el código',
    docDescription:
      'Pega un link y obtén su código QR. Descárgalo en PNG o cópialo como imagen. Todo ocurre en tu navegador.',
    brand: 'Generador de QR',
    langLabel: 'Idioma',
    title: 'Pega un link',
    subtitle: 'Pégalo o escríbelo para crear su código QR.',
    generate: 'Generar QR',
    statusGenerated: 'Código QR generado.',
    inputLabel: 'Link',
    placeholder: 'https://ejemplo.com',
    clear: 'Borrar',
    empty: 'Tu QR aparecerá aquí',
    download: 'Descargar PNG',
    copy: 'Copiar imagen',
    copied: 'Copiado',
    downloaded: 'Descargado',
    paste: 'Pegar',
    kClear: 'borrar',
    kPaste: 'pegar',
    kDownload: 'descargar',
    kCopy: 'generar y copiar',
    privacy: 'Se genera en tu navegador. El link no sale de tu dispositivo.',
    source: 'Código abierto en GitHub',
    privacyLink: 'Privacidad y cookies',
    cookieSettings: 'Preferencias de cookies',
    consentTitle: 'Cookies de analítica',
    consentBody: 'Si aceptas, Google Analytics usará cookies para contar visitas y acciones. El link que pegas no se envía.',
    consentMore: 'Más información',
    consentReject: 'Rechazar',
    consentAccept: 'Aceptar',
    qrAlt: (host: string) => `Código QR que lleva a ${host}`,
    hintScheme: (url: string) => `Se usará ${url}`,
    hintClipboardEmpty: 'El portapapeles está vacío. Copia un link primero.',
    hintPasteDenied: (keys: string) => `No se pudo leer el portapapeles. Pega con ${keys}.`,
    errInvalid: 'Eso no parece un link. Prueba con algo como ejemplo.com.',
    errTooLong: 'El link es demasiado largo para un QR. Usa uno más corto.',
    errCopy: 'Tu navegador no permite copiar imágenes. Usa «Descargar PNG».',
    errCopyFailed: 'No se pudo copiar la imagen. Inténtalo de nuevo o descárgala.',
    statusCopied: 'Imagen copiada al portapapeles.',
    statusDownloaded: 'Descarga iniciada.',
  },
  en: {
    docTitle: 'QR Generator: paste a link, download the code',
    docDescription:
      'Paste a link and get its QR code. Download it as a PNG or copy it as an image. Everything happens in your browser.',
    brand: 'QR Generator',
    langLabel: 'Language',
    title: 'Paste a link',
    subtitle: 'Paste or type it to create its QR code.',
    generate: 'Generate QR',
    statusGenerated: 'QR code generated.',
    inputLabel: 'Link',
    placeholder: 'https://example.com',
    clear: 'Clear',
    empty: 'Your QR code will appear here',
    download: 'Download PNG',
    copy: 'Copy image',
    copied: 'Copied',
    downloaded: 'Downloaded',
    paste: 'Paste',
    kClear: 'clear',
    kPaste: 'paste',
    kDownload: 'download',
    kCopy: 'generate and copy',
    privacy: 'Generated in your browser. The link never leaves your device.',
    source: 'Open source on GitHub',
    privacyLink: 'Privacy and cookies',
    cookieSettings: 'Cookie settings',
    consentTitle: 'Analytics cookies',
    consentBody: "If you accept, Google Analytics will use cookies to count visits and actions. The link you paste isn't sent.",
    consentMore: 'Learn more',
    consentReject: 'Reject',
    consentAccept: 'Accept',
    qrAlt: (host: string) => `QR code linking to ${host}`,
    hintScheme: (url: string) => `Will use ${url}`,
    hintClipboardEmpty: 'Your clipboard is empty. Copy a link first.',
    hintPasteDenied: (keys: string) => `Couldn't read the clipboard. Paste with ${keys}.`,
    errInvalid: "That doesn't look like a link. Try something like example.com.",
    errTooLong: 'This link is too long for a QR code. Use a shorter one.',
    errCopy: "Your browser can't copy images. Use “Download PNG” instead.",
    errCopyFailed: "Couldn't copy the image. Try again or download it.",
    statusCopied: 'Image copied to clipboard.',
    statusDownloaded: 'Download started.',
  },
} as const;

type Strings = (typeof strings)['es'];
export type Key = { [K in keyof Strings]: Strings[K] extends string ? K : never }[keyof Strings];

const STORAGE_KEY = 'qr-lang';

export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    /* storage unavailable */
  }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const p of prefs) {
    const base = p.toLowerCase().slice(0, 2);
    if (base === 'es' || base === 'en') return base;
  }
  return 'en';
}

export function saveLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* storage unavailable */
  }
}

export function t(lang: Lang): Strings {
  return strings[lang] as Strings;
}

/** Fill every [data-i18n] text node and [data-i18n-attr="attr:key,..."] attribute. */
export function applyStatic(lang: Lang): void {
  const s = t(lang);
  document.documentElement.lang = lang;
  document.title = s.docTitle;
  document.querySelector('meta[name="description"]')?.setAttribute('content', s.docDescription);

  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n as Key;
    el.textContent = s[key];
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr!.split(',')) {
      const [attr, key] = pair.split(':') as [string, Key];
      el.setAttribute(attr, s[key]);
    }
  });
}
