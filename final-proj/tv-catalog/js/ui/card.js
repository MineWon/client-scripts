import { el } from '../utils.js';
import { STATUS_LABELS } from '../constants.js';

/**
 * Карточка шоу. `show` — нормализованный объект из api.js или запись из «Моего списка».
 * Если передан `entry`, показываем статус; с `showNote` — ещё оценку и заметку пользователя.
 */
export function createCard(show, { entry = null, onOpen, showNote = false } = {}) {
  const poster = show.image
    ? el('img', { src: show.image, alt: `Постер: ${show.name}`, loading: 'lazy', width: 210, height: 295 })
    : el('div', { class: 'poster-placeholder', text: 'Нет постера' });

  const meta = [show.year, show.genres.slice(0, 2).join(', ')].filter(Boolean).join(' · ');

  const button = el(
    'button',
    { class: 'card-btn', type: 'button', 'aria-label': `Открыть: ${show.name}`, onclick: () => onOpen?.(show) },
    poster,
    el('div', { class: 'card-body' }, el('h3', { text: show.name }), el('p', { class: 'meta', text: meta })),
  );

  const card = el('article', { class: 'card' }, button);

  if (typeof show.rating === 'number') {
    card.append(el('span', { class: 'badge rating', text: `★ ${show.rating.toFixed(1)}` }));
  }
  if (entry) {
    card.append(el('span', { class: `badge status status-${entry.status}`, text: STATUS_LABELS[entry.status] }));
    if (showNote) {
      card.append(
        el(
          'div',
          { class: 'card-extra' },
          entry.rating ? el('p', { class: 'my-rating', text: `Моя оценка: ${entry.rating}/10` }) : null,
          entry.note ? el('p', { class: 'my-note', text: entry.note }) : null,
        ),
      );
    }
  }
  return card;
}
