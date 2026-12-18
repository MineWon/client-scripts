import { el, clear, sanitizeHtml, validateEntry } from '../utils.js';
import { STATUS_LABELS, NOTE_MAX } from '../constants.js';
import { getShowDetails } from '../api.js';
import { getEntry, setEntry, removeEntry } from '../state.js';
import { toast } from './toast.js';

const dialog = document.getElementById('modal');
const body = dialog.querySelector('.modal-body');
let controller = null;

document.getElementById('modal-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close(); // клик по подложке
});
dialog.addEventListener('close', () => controller?.abort());

export function openShowModal(show, onChange) {
  controller?.abort();
  controller = new AbortController();
  clear(body);

  const episodesBox = el('section', { class: 'episodes' });
  body.append(buildHeader(show), buildForm(show, onChange), episodesBox);
  loadEpisodes(show, episodesBox);

  if (!dialog.open) dialog.showModal();
}

function buildHeader(show) {
  // у неполного шоу (из «Моего списка») описания пока нет — ничего не пишем, пока не пришёл ответ API
  const summary = show.summary ? sanitizeHtml(show.summary) : show.partial ? null : el('p', { text: 'Описание отсутствует.' });
  return el(
    'div',
    { class: 'modal-head' },
    show.imageLarge ? el('img', { src: show.imageLarge, alt: `Постер: ${show.name}`, class: 'modal-poster' }) : null,
    el(
      'div',
      { class: 'modal-info' },
      el('h2', { id: 'modal-title', text: show.name }),
      el('p', { class: 'meta', text: [show.year, show.genres.join(', '), show.network, show.status].filter(Boolean).join(' · ') }),
      typeof show.rating === 'number' ? el('p', { class: 'rating-line', text: `★ ${show.rating.toFixed(1)} на TVMaze` }) : null,
      el('div', { class: 'summary' }, summary),
    ),
  );
}

async function loadEpisodes(show, box) {
  box.append(el('h3', { text: 'Эпизоды' }), el('p', { class: 'state-text', text: 'Загрузка эпизодов…' }));
  try {
    const details = await getShowDetails(show.id, { signal: controller.signal });
    clear(box);

    // Шоу из «Моего списка» неполное (нет рейтинга, статуса, сети, описания), а в списке TVMaze описания может не быть —
    // достраиваем заголовок по ответу API
    if (show.partial || (!show.summary && details.summary)) {
      body.querySelector('.modal-head')?.replaceWith(buildHeader({ ...details, imageLarge: show.imageLarge || details.imageLarge }));
    }
    box.append(el('h3', { text: 'Эпизоды' }));
    if (!details.episodes.length) {
      box.append(el('p', { class: 'state-text', text: 'Информация об эпизодах отсутствует.' }));
      return;
    }
    const seasons = Map.groupBy(details.episodes, (e) => e.season);
    for (const [season, items] of seasons) {
      box.append(
        el(
          'details',
          {},
          el('summary', { text: `Сезон ${season} · ${items.length} эп.` }),
          el(
            'ol',
            { class: 'ep-list' },
            items.map((e) => el('li', { value: e.number ?? undefined, text: `${e.name}${e.airdate ? ` (${e.airdate})` : ''}` })),
          ),
        ),
      );
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    clear(box);
    box.append(
      el('h3', { text: 'Эпизоды' }),
      el('p', { class: 'state-text error', text: err.message }),
      el('button', { type: 'button', class: 'btn secondary', text: 'Повторить', onclick: () => { clear(box); loadEpisodes(show, box); } }),
    );
  }
}

function field(label, control, errorId) {
  return el('label', { class: 'field' }, el('span', { text: label }), control, el('small', { class: 'error', id: errorId, role: 'alert' }));
}

function buildForm(show, onChange) {
  const entry = getEntry(show.id);

  const status = el(
    'select',
    { name: 'status', 'aria-describedby': 'err-status' },
    el('option', { value: '', text: '— выберите —' }),
    Object.entries(STATUS_LABELS).map(([v, label]) => el('option', { value: v, text: label, selected: entry?.status === v })),
  );
  const rating = el('input', { name: 'rating', type: 'number', min: 1, max: 10, step: 1, placeholder: '1–10', value: entry?.rating ?? '', 'aria-describedby': 'err-rating' });
  const note = el('textarea', { name: 'note', rows: 3, maxlength: NOTE_MAX + 50, placeholder: 'Ваши впечатления…', 'aria-describedby': 'err-note', text: entry?.note ?? '' });

  const form = el(
    'form',
    { class: 'entry-form', novalidate: true },
    el('h3', { text: entry ? 'Редактировать в моём списке' : 'Добавить в мой список' }),
    field('Статус', status, 'err-status'),
    field('Моя оценка (необязательно)', rating, 'err-rating'),
    field(`Заметка (до ${NOTE_MAX} символов)`, note, 'err-note'),
  );

  const actions = el('div', { class: 'form-actions' }, el('button', { type: 'submit', class: 'btn', text: entry ? 'Сохранить' : 'Добавить' }));
  if (entry) {
    actions.append(
      el('button', {
        type: 'button',
        class: 'btn danger',
        text: 'Удалить из списка',
        onclick: () => {
          removeEntry(show.id);
          toast(`«${show.name}» удалён из списка`);
          onChange?.();
          dialog.close();
        },
      }),
    );
  }
  form.append(actions);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { errors, value } = validateEntry({ status: status.value, rating: rating.value, note: note.value });
    for (const key of ['status', 'rating', 'note']) {
      form.querySelector(`#err-${key}`).textContent = errors[key] ?? '';
    }
    if (Object.keys(errors).length) {
      form.querySelector('.error:not(:empty)')?.previousElementSibling?.focus();
      return;
    }
    if (setEntry(show, value)) toast(entry ? 'Изменения сохранены' : `«${show.name}» добавлен в список`, 'success');
    onChange?.();
    dialog.close();
  });

  return form;
}
