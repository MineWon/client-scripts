import { STATUS_LABELS } from './constants.js';

export const STORAGE_KEY = 'tvcatalog:v1';

const defaults = () => ({
  list: {},
  filters: { query: '', genre: '', minRating: 0, sort: 'default' },
});

function cleanList(list) {
  const result = {};
  if (!list || typeof list !== 'object') return result;
  for (const [key, e] of Object.entries(list)) {
    if (!e || typeof e !== 'object') continue;
    if (!Number.isInteger(e.id) || !Object.hasOwn(STATUS_LABELS, e.status)) continue;
    result[key] = {
      id: e.id,
      name: String(e.name ?? ''),
      image: typeof e.image === 'string' ? e.image : null,
      genres: Array.isArray(e.genres) ? e.genres.map(String) : [],
      year: e.year ? String(e.year) : null,
      status: e.status,
      rating: Number.isInteger(e.rating) && e.rating >= 1 && e.rating <= 10 ? e.rating : null,
      note: String(e.note ?? '').slice(0, 300),
      updatedAt: Number(e.updatedAt) || 0,
    };
  }
  return result;
}

/** Читает данные из localStorage; при повреждённом JSON возвращает значения по умолчанию. */
export function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    const base = defaults();
    return {
      list: cleanList(data?.list),
      filters: { ...base.filters, ...(data?.filters && typeof data.filters === 'object' ? data.filters : {}) },
    };
  } catch {
    return defaults();
  }
}

/** @returns {boolean} удалось ли сохранить (хранилище может быть переполнено или недоступно) */
export function save(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
