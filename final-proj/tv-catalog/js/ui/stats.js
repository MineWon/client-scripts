import { el, clear } from '../utils.js';
import { STATUS_LABELS, GENRES } from '../constants.js';
import { listEntries } from '../state.js';

export function renderStats(root) {
  clear(root);
  const entries = listEntries();
  if (!entries.length) {
    root.append(el('p', { class: 'state-text', text: 'Статистика появится, когда вы добавите шоу в свой список.' }));
    return;
  }

  const rated = entries.filter((e) => e.rating);
  const avg = rated.length ? (rated.reduce((s, e) => s + e.rating, 0) / rated.length).toFixed(1) : '—';

  const tiles = el(
    'div',
    { class: 'tiles' },
    tile(entries.length, 'всего в списке'),
    ...Object.entries(STATUS_LABELS).map(([key, label]) => tile(entries.filter((e) => e.status === key).length, label)),
    tile(avg, 'средняя оценка'),
  );

  const genreCount = new Map();
  for (const e of entries) for (const g of e.genres) genreCount.set(g, (genreCount.get(g) ?? 0) + 1);
  const top = [...genreCount].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const max = top[0]?.[1] ?? 1;

  const bars = el(
    'section',
    { class: 'bars' },
    el('h3', { text: 'Любимые жанры' }),
    top.length
      ? top.map(([genre, n]) => {
          const fill = el('div', { class: 'bar-fill' });
          fill.style.width = `${Math.round((n / max) * 100)}%`; // через CSSOM — совместимо с CSP
          return el('div', { class: 'bar-row' }, el('span', { class: 'bar-label', text: GENRES[genre] ?? genre }), el('div', { class: 'bar-track' }, fill), el('span', { class: 'bar-n', text: n }));
        })
      : el('p', { class: 'state-text', text: 'Нет данных о жанрах.' }),
  );

  const best = [...rated].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const bestBox = el(
    'section',
    { class: 'bars' },
    el('h3', { text: 'Лучшее по моим оценкам' }),
    best.length
      ? el('ol', { class: 'best' }, best.map((e) => el('li', { text: `${e.name} — ${e.rating}/10` })))
      : el('p', { class: 'state-text', text: 'Вы ещё не поставили ни одной оценки.' }),
  );

  root.append(tiles, bars, bestBox);
}

function tile(value, label) {
  return el('div', { class: 'tile' }, el('strong', { text: value }), el('span', { text: label }));
}
