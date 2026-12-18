import { el, clear } from '../utils.js';
import { STATUS_LABELS } from '../constants.js';
import { listEntries, getEntry } from '../state.js';
import { createCard } from './card.js';

let statusFilter = 'all';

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
    el('div', { class: 'grid' }, visible.map((entry) => createCard({ ...entry, rating: null }, { entry: getEntry(entry.id), onOpen: () => onOpen(entry), showNote: true }))),
  );
}
