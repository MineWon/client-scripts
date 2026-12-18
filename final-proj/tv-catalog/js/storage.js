import { STATUS_LABELS, GENRES, SORTS, RATINGS, QUERY_MAX } from './constants.js';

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

const pick = (value, allowed, fallback) => (typeof value === 'string' && Object.hasOwn(allowed, value) ? value : fallback);

// Фильтры из хранилища могли быть изменены вручную: берём только допустимые значения нужного типа
function cleanFilters(filters) {
  const base = defaults().filters;
  const f = filters && typeof filters === 'object' ? filters : {};
  return {
    query: typeof f.query === 'string' ? f.query.slice(0, QUERY_MAX) : base.query,
    genre: pick(f.genre, GENRES, base.genre),
    minRating: RATINGS.includes(f.minRating) ? f.minRating : base.minRating,
    sort: pick(f.sort, SORTS, base.sort),
  };
}

/** Читает данные из localStorage; повреждённый JSON и значения неверного типа заменяет значениями по умолчанию. */
export function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    return { list: cleanList(data?.list), filters: cleanFilters(data?.filters) };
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
