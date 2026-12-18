const BASE = 'https://api.tvmaze.com';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Кэш ответов на время сессии: повторный поиск/открытие карточки не шлёт лишних запросов.
const cache = new Map();

async function request(path, { signal } = {}) {
  if (cache.has(path)) return cache.get(path);

  let response;
  try {
    response = await fetch(BASE + path, { signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Нет соединения с сервером. Проверьте интернет и повторите попытку.');
  }

  if (response.status === 429) throw new ApiError('Слишком много запросов. Подождите немного.', 429);
  if (response.status === 404) throw new ApiError('Ничего не найдено.', 404);
  if (!response.ok) throw new ApiError(`Ошибка сервера (${response.status}).`, response.status);

  let data;
  try {
    data = await response.json();
  } catch {
    throw new ApiError('Сервер вернул некорректный ответ.');
  }
  cache.set(path, data);
  return data;
}

const https = (url) => (url ? url.replace(/^http:/, 'https:') : null);

export function normalizeShow(raw) {
  return {
    id: raw.id,
    name: String(raw.name ?? 'Без названия'),
    image: https(raw.image?.medium),
    imageLarge: https(raw.image?.original ?? raw.image?.medium),
    genres: Array.isArray(raw.genres) ? raw.genres : [],
    rating: typeof raw.rating?.average === 'number' ? raw.rating.average : null,
    year: raw.premiered ? raw.premiered.slice(0, 4) : null,
    status: raw.status ?? '',
    summary: raw.summary ?? '',
    network: raw.network?.name ?? raw.webChannel?.name ?? '',
    language: raw.language ?? '',
  };
}

export async function getShows(page, opts) {
  const data = await request(`/shows?page=${page}`, opts);
  return data.map(normalizeShow);
}

export async function searchShows(query, opts) {
  const data = await request(`/search/shows?q=${encodeURIComponent(query)}`, opts);
  return data.map((item) => normalizeShow(item.show));
}

export async function getShowDetails(id, opts) {
  const data = await request(`/shows/${encodeURIComponent(id)}?embed=episodes`, opts);
  const episodes = (data._embedded?.episodes ?? []).map((e) => ({
    id: e.id,
    season: e.season,
    number: e.number,
    name: String(e.name ?? ''),
    airdate: e.airdate ?? '',
  }));
  return { ...normalizeShow(data), episodes };
}
