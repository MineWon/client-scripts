import { load, save } from './storage.js';
import { toast } from './ui/toast.js';

const initial = load();

export const state = {
  list: initial.list,
  filters: initial.filters,
};

export function persist() {
  const ok = save({ list: state.list, filters: state.filters });
  if (!ok) toast('Не удалось сохранить данные в браузере (хранилище недоступно или переполнено).', 'error');
  return ok;
}

/** Перечитать личный список из localStorage (после изменений в другой вкладке). Фильтры у каждой вкладки свои. */
export function reload() {
  state.list = load().list;
}

export const getEntry = (id) => state.list[id] ?? null;

export function setEntry(show, { status, rating, note }) {
  state.list[show.id] = {
    id: show.id,
    name: show.name,
    image: show.image,
    genres: show.genres,
    year: show.year,
    status,
    rating,
    note,
    updatedAt: Date.now(),
  };
  return persist();
}

export function removeEntry(id) {
  delete state.list[id];
  return persist();
}

export const listEntries = () => Object.values(state.list);
