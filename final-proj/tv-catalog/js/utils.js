import { STATUS_LABELS, NOTE_MAX } from './constants.js';


//обертка для отложенного вызова fngtht
export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}


export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : String(value));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  node.replaceChildren();
}

const ALLOWED_TAGS = new Set(['P', 'B', 'I', 'EM', 'STRONG', 'BR']);
const DROP_TAGS = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED']);

/**
 * Описания шоу приходят из API как HTML. Разрешаем только простое форматирование,
 * остальные теги отбрасываем (остаётся текст), атрибуты не копируются вообще.
 */
export function sanitizeHtml(html) {
  const doc = new DOMParser().parseFromString(String(html ?? ''), 'text/html');
  const fragment = document.createDocumentFragment();
  const walk = (source, target) => {
    for (const node of source.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.append(document.createTextNode(node.textContent));
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (DROP_TAGS.has(node.tagName)) continue;
        if (ALLOWED_TAGS.has(node.tagName)) {
          const copy = document.createElement(node.tagName.toLowerCase());
          walk(node, copy);
          target.append(copy);
        } else {
          walk(node, target);
        }
      }
    }
  };
  walk(doc.body, fragment);
  return fragment;
}

// проверка формы
export function validateEntry({ status, rating, note }) {
  const errors = {};
  if (!Object.hasOwn(STATUS_LABELS, status)) errors.status = 'Выберите статус';

  let ratingValue = null;
  const rawRating = String(rating ?? '').trim();
  if (rawRating !== '') {
    const n = Number(rawRating);
    if (!Number.isInteger(n) || n < 1 || n > 10) errors.rating = 'Оценка — целое число от 1 до 10';
    else ratingValue = n;
  }

  const noteValue = String(note ?? '').trim();
  if (noteValue.length > NOTE_MAX) errors.note = `Заметка не длиннее ${NOTE_MAX} символов`;

  return { errors, value: { status, rating: ratingValue, note: noteValue } };
}