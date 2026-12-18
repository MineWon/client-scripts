import { el, clear } from '../utils.js';
import { STATUS_LABELS } from '../constants.js';
import { listEntries, getEntry } from '../state.js';
import { createCard } from './card.js';

let statusFilter = 'all';

/**
 * Запись списка хранит только часть данных шоу, а её поля `status` и `rating` — личные
 * (статус просмотра и оценка пользователя), а не данные TVMaze. Поэтому для карточки и окна
 * из записи строится отдельный объект «шоу»; недостающее окно дозагружает из API (`partial`).
 */
function entryToShow(entry) {
  return {
    id: entry.id,
    name: entry.name,
    image: entry.image,
    imageLarge: entry.image,
    genres: entry.genres,
    year: entry.year,
    rating: null,
    status: '',
    network: '',
    summary: '',
    partial: true,
  };
}

export function renderMyList(root, { onOpen }) {
  clear(root);
  const entries = listEntries().sort((a, b) => b.updatedAt - a.updatedAt);

  const chips = el(
    'div',
    { class: 'chips', role: 'group', 'aria-label': 'Фильтр по статусу' },
    ...['all', ...Object.keys(STATUS_LABELS)].map((key) => {
      const count = key === 'all' ? entries.length : entries.filter((e) => e.status === key).length;
      const label = key === 'all' ? 'Все' : STATUS_LABELS[key];
      return el('button', {
        type: 'button',
        class: `chip${statusFilter === key ? ' active' : ''}`,
        'aria-pressed': statusFilter === key,
        text: `${label} (${count})`,
        onclick: () => {
          statusFilter = key;
          renderMyList(root, { onOpen });
        },
      });
    }),
  );
  root.append(chips);

  const visible = statusFilter === 'all' ? entries : entries.filter((e) => e.status === statusFilter);
  if (!entries.length) {
    root.append(el('p', { class: 'state-text', text: 'Список пока пуст. Найдите сериал в каталоге и добавьте его.' }));
    return;
  }
  if (!visible.length) {
    root.append(el('p', { class: 'state-text', text: 'В этой категории ничего нет.' }));
    return;
  }
  root.append(
    el('div', { class: 'grid' }, visible.map((entry) => createCard(entryToShow(entry), { entry: getEntry(entry.id), onOpen, showNote: true }))),
  );
}
