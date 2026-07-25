// Client-side i18n runtime. Default English; auto-detects Spanish from the
// browser and remembers the user's choice. Shared by every page's script.
import { UI, LANGS, fmt } from './i18n.js';
import { NIVELES, ESPECIALIDADES, TIPOS, catLabel } from './data/cartas.js';

const CATMAP = { esp: ESPECIALIDADES, tipo: TIPOS, niv: NIVELES };

export function detectLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved && LANGS.includes(saved)) return saved;
  } catch {}
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('es') ? 'es' : 'en';
}

export function currentLang() {
  return document.documentElement.dataset.lang || 'en';
}

export function t(key, vars) {
  const lang = currentLang();
  const s = (UI[lang] && UI[lang][key] != null ? UI[lang][key] : UI.en[key]) ?? key;
  return vars ? fmt(s, vars) : s;
}

// Etiqueta de categoría con emoji si corresponde (para chips/badges dinámicos).
export function catText(cat, key, lang = currentLang()) {
  const entry = CATMAP[cat] && CATMAP[cat][key];
  const label = catLabel(entry, lang);
  return entry && entry.emoji ? `${entry.emoji} ${label}` : label;
}

export function applyI18n(lang) {
  const dict = UI[lang] || UI.en;
  document.documentElement.lang = lang;
  document.documentElement.dataset.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const k = el.dataset.i18n;
    if (dict[k] != null) el.textContent = dict[k];
  });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const k = el.dataset.i18nHtml;
    if (dict[k] != null) el.innerHTML = dict[k];
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    const k = el.dataset.i18nPh;
    if (dict[k] != null) el.setAttribute('placeholder', dict[k]);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const k = el.dataset.i18nTitle;
    if (dict[k] != null) el.setAttribute('title', dict[k]);
  });
  document.querySelectorAll('[data-cat][data-key]').forEach((el) => {
    el.textContent = catText(el.dataset.cat, el.dataset.key, lang);
  });

  document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
}

// Se llama una vez por página (desde el layout). Cablea el botón de idioma.
export function initLang() {
  applyI18n(detectLang());
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = currentLang() === 'en' ? 'es' : 'en';
      try { localStorage.setItem('lang', next); } catch {}
      applyI18n(next);
    });
  });
}
