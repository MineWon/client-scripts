import { state, persist, reload, getEntry, listEntries } from './state.js';
import { STORAGE_KEY } from './storage.js';
import * as api from './api.js';
import { debounce, el, clear } from './utils.js';
import { GENRES, SORTS, RATINGS, PAGE_SIZE, SEARCH_MIN, QUERY_MAX } from './constants.js';
import { createCard } from './ui/card.js';
import { openShowModal } from './ui/modal.js';
import { renderMyList } from './ui/mylist.js';
import { renderStats } from './ui/stats.js';

const $ = (sel) => document.querySelector(sel);
const dom = {
  query: $('#f-query'),
  genre: $('#f-genre'),
  rating: $('#f-rating'),
  sort: $('#f-sort'),
  reset: $('#f-reset'),
  info: $('#catalog-info'),
  grid: $('#catalog-grid'),
  stateBox: $('#catalog-state'),
  pager: $('#catalog-pager'),
  count: $('#mylist-count'),
  views: { catalog: $('#view-catalog'), mylist: $('#view-mylist'), stats: $('#view-stats') },
};

// Несохраняемое состояние каталога
const catalog = { shows: [], status: 'idle', error: '', apiPage: 0, hasMore: true, mode: 'catalog', page: 1 };
let currentTab = 'catalog';
let controller = null;

/* ---------- Загрузка данных ---------- */

async function loadCatalog({ more = false } = {}) {
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  const query = state.filters.query.trim();

  if (query.length > 0 && query.length < SEARCH_MIN) {
    catalog.status = 'hint';
    renderCatalog();
    return;
  }

  catalog.status = 'loading';
  renderCatalog();

  try {
    if (query) {
      catalog.shows = await api.searchShows(query, { signal });
      catalog.mode = 'search';
      catalog.hasMore = false;
    } else {
      const nextPage = more ? catalog.apiPage + 1 : 0;
      try {
        const items = await api.getShows(nextPage, { signal });
        catalog.shows = more ? [...catalog.shows, ...items] : items;
        catalog.apiPage = nextPage;
        catalog.hasMore = items.length > 0;
      } catch (err) {
        if (more && err.status === 404) catalog.hasMore = false; // страницы закончились
        else throw err;
      }
      catalog.mode = 'catalog';
    }
    catalog.status = 'ready';
  } catch (err) {
    if (err.name === 'AbortError') return;
    catalog.status = 'error';
    catalog.error = err.message || 'Неизвестная ошибка';
  }
  renderCatalog();
}

/* ---------- Фильтрация и сортировка ---------- */

function visibleShows() {
  const { genre, minRating, sort } = state.filters;
  let items = catalog.shows.filter((s) => (!genre || s.genres.includes(genre)) && (!minRating || (s.rating ?? 0) >= minRating));
  const by = {
    rating: (a, b) => (b.rating ?? -1) - (a.rating ?? -1),
    name: (a, b) => a.name.localeCompare(b.name, 'ru'),
    year: (a, b) => Number(b.year ?? 0) - Number(a.year ?? 0),
  }[sort];
  if (by) items = [...items].sort(by);
  return items;
}

/* ---------- Рендер ---------- */

function renderCatalog() {
  clear(dom.grid);
  clear(dom.stateBox);
  clear(dom.pager);
  dom.info.textContent = '';

  if (catalog.status === 'loading') {
    dom.stateBox.append(el('div', { class: 'spinner', role: 'status', 'aria-label': 'Загрузка' }), el('p', { text: 'Загрузка…' }));
    return;
  }
  if (catalog.status === 'hint') {
    dom.stateBox.append(el('p', { text: `Введите минимум ${SEARCH_MIN} символа для поиска.` }));
    return;
  }
  if (catalog.status === 'error') {
    dom.stateBox.append(
      el('p', { class: 'error', text: `⚠️ ${catalog.error}` }),
      el('button', { type: 'button', class: 'btn', text: 'Повторить', onclick: () => loadCatalog() }),
    );
    return;
  }
  if (catalog.status !== 'ready') return;

  const items = visibleShows();
  const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  catalog.page = Math.min(catalog.page, pages);
  const slice = items.slice((catalog.page - 1) * PAGE_SIZE, catalog.page * PAGE_SIZE);

  dom.info.textContent = `Найдено: ${items.length} ${catalog.mode === 'search' ? ` по запросу «${state.filters.query.trim()}»` : ''}`;

  if (!items.length) {
    dom.stateBox.append(el('p', { text: 'Ничего не найдено. Измените запрос или сбросьте фильтры.' }));
  }
  dom.grid.append(...slice.map((show) => createCard(show, { entry: getEntry(show.id), onOpen: openModal })));

  if (pages > 1) {
    dom.pager.append(
      el('button', { type: 'button', class: 'btn secondary', text: '← Назад', disabled: catalog.page === 1, onclick: () => goPage(catalog.page - 1) }),
      el('span', { text: `Стр. ${catalog.page} из ${pages}` }),
      el('button', { type: 'button', class: 'btn secondary', text: 'Вперёд →', disabled: catalog.page === pages, onclick: () => goPage(catalog.page + 1) }),
    );
  }
  if (catalog.mode === 'catalog' && catalog.hasMore) {
    dom.pager.append(el('button', { type: 'button', class: 'btn', text: 'Загрузить ещё из каталога', onclick: () => loadCatalog({ more: true }) }));
  }
}

function goPage(n) {
  catalog.page = n;
  renderCatalog();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderCount() {
  dom.count.textContent = listEntries().length;
}

function renderTab() {
  for (const [name, node] of Object.entries(dom.views)) node.hidden = name !== currentTab;
  for (const tab of document.querySelectorAll('.tab')) {
    const active = tab.dataset.tab === currentTab;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active);
  }
  if (currentTab === 'catalog') renderCatalog();
  if (currentTab === 'mylist') renderMyList(dom.views.mylist, { onOpen: openModal });
  if (currentTab === 'stats') renderStats(dom.views.stats);
}

function refresh() {
  renderCount();
  renderTab();
}

function openModal(show) {
  openShowModal(show, refresh);
}

/* ---------- Инициализация фильтров ---------- */

function fillSelect(select, options, current) {
  select.append(...options.map(([value, label]) => el('option', { value, text: label, selected: String(current) === String(value) })));
}

function initFilters() {
  const f = state.filters;
  fillSelect(dom.genre, Object.entries(GENRES), f.genre);
  fillSelect(dom.rating, RATINGS.map((r) => [r, r ? `${r}+` : 'Любой']), f.minRating);
  fillSelect(dom.sort, Object.entries(SORTS), f.sort);
  dom.query.value = f.query;
}

function onFilterChange() {
  state.filters.genre = dom.genre.value;
  state.filters.minRating = Number(dom.rating.value) || 0;
  state.filters.sort = dom.sort.value;
  persist();
  catalog.page = 1;
  renderCatalog();
}

const onQueryInput = debounce(() => {
  state.filters.query = dom.query.value.slice(0, QUERY_MAX);
  persist();
  catalog.page = 1;
  loadCatalog();
}, 400);

dom.query.addEventListener('input', onQueryInput);
for (const select of [dom.genre, dom.rating, dom.sort]) select.addEventListener('change', onFilterChange);
dom.reset.addEventListener('click', () => {
  state.filters = { query: '', genre: '', minRating: 0, sort: 'default' };
  persist();
  clear(dom.genre); clear(dom.rating); clear(dom.sort);
  initFilters();
  catalog.page = 1;
  loadCatalog();
});
$('#filters').addEventListener('submit', (e) => e.preventDefault());

for (const tab of document.querySelectorAll('.tab')) {
  tab.addEventListener('click', () => {
    currentTab = tab.dataset.tab;
    renderTab();
  });
}

window.addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY) return;
  reload();
  refresh();
});

initFilters();
renderCount();
loadCatalog();
