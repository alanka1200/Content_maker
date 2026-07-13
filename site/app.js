const SITE_PASSWORD = 'hub-2026-alan';
const AUTH_KEY = 'content-hub-auth';

const gateEl = document.getElementById('gate');
const gateForm = document.getElementById('gate-form');
const gatePasswordInput = document.getElementById('gate-password');
const gateError = document.getElementById('gate-error');
const appEl = document.getElementById('app');

function checkAuth() {
  if (localStorage.getItem(AUTH_KEY) === 'ok') {
    unlock();
  }
}

function unlock() {
  localStorage.setItem(AUTH_KEY, 'ok');
  gateEl.hidden = true;
  appEl.hidden = false;
  init();
}

gateForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (gatePasswordInput.value === SITE_PASSWORD) {
    gateError.hidden = true;
    unlock();
  } else {
    gateError.hidden = false;
  }
});

checkAuth();

const CATEGORY_LABELS = {
  post: 'Посты',
  reels: 'Reels/Shorts',
  youtube: 'YouTube',
  'video-prompt': 'Видео-промпты',
};

const STATUS_LABELS = {
  draft: 'Черновик',
  ready: 'Готово',
  published: 'Опубликовано',
};

let allItems = [];
let activeCategory = 'all';
let activeStatus = 'all';
let activeId = null;

const app = document.getElementById('app');
const listEl = document.getElementById('item-list');
const emptyMsg = document.getElementById('empty-msg');
const detailContent = document.getElementById('detail-content');
const backBtn = document.getElementById('back-btn');
const categoryFiltersEl = document.getElementById('category-filters');
const statusFiltersEl = document.getElementById('status-filters');
const itemCountEl = document.getElementById('item-count');

const CHEVRON_SVG =
  '<svg class="item-card-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>';

function buildFilters() {
  const categories = ['all', ...Object.keys(CATEGORY_LABELS)];
  categoryFiltersEl.innerHTML = categories
    .map(
      (c) =>
        `<button class="filter-btn${c === activeCategory ? ' active' : ''}" data-cat="${c}">${
          c === 'all' ? 'Все категории' : CATEGORY_LABELS[c]
        }</button>`
    )
    .join('');

  const statuses = ['all', ...Object.keys(STATUS_LABELS)];
  statusFiltersEl.innerHTML = statuses
    .map(
      (s) =>
        `<button class="filter-btn${s === activeStatus ? ' active' : ''}" data-status="${s}">${
          s === 'all' ? 'Любой статус' : STATUS_LABELS[s]
        }</button>`
    )
    .join('');

  categoryFiltersEl.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      buildFilters();
      renderList();
    });
  });
  statusFiltersEl.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStatus = btn.dataset.status;
      buildFilters();
      renderList();
    });
  });
}

function filteredItems() {
  return allItems.filter((item) => {
    const catOk = activeCategory === 'all' || item.category === activeCategory;
    const statusOk = activeStatus === 'all' || item.status === activeStatus;
    return catOk && statusOk;
  });
}

function renderList() {
  const items = filteredItems();
  emptyMsg.hidden = items.length > 0;
  itemCountEl.textContent = items.length
    ? `${items.length} ${pluralize(items.length)}`
    : '';

  if (!items.find((i) => i.id === activeId)) {
    activeId = items.length ? items[0].id : null;
  }

  listEl.innerHTML = items
    .map(
      (item) => `
    <li class="item-card${item.id === activeId ? ' active' : ''}" data-id="${item.id}">
      <div class="item-card-main">
        <div class="item-title">${escapeHtml(item.title)}</div>
        <div class="item-meta">
          <span class="badge ${item.status}">${STATUS_LABELS[item.status] || item.status}</span>
          <span>${CATEGORY_LABELS[item.category] || item.category}</span>
          <span>${item.date || ''}</span>
        </div>
      </div>
      ${CHEVRON_SVG}
    </li>`
    )
    .join('');

  listEl.querySelectorAll('.item-card').forEach((card) => {
    card.addEventListener('click', () => {
      activeId = card.dataset.id;
      renderList();
      renderDetail();
      app.classList.add('detail-open');
    });
  });

  renderDetail();
}

function pluralize(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'элемент';
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100)) return 'элемента';
  return 'элементов';
}

function renderDetail() {
  const item = allItems.find((i) => i.id === activeId);
  if (!item) {
    detailContent.innerHTML = '<p class="placeholder">Выбери элемент слева, чтобы увидеть содержимое.</p>';
    return;
  }

  let fieldsHtml = '';

  if (item.body) {
    fieldsHtml += field('Текст', item.body);
  }
  if (item.image_prompt) {
    fieldsHtml += field('Промпт для картинки', item.image_prompt);
  }
  if (item.related) {
    fieldsHtml += field('Связано с', item.related);
  }
  if (item.timeline && item.timeline.length) {
    fieldsHtml += timelineField(item.timeline);
  }

  detailContent.innerHTML = `
    <h2 class="detail-title">${escapeHtml(item.title)}</h2>
    <div class="detail-meta">
      <span class="badge ${item.status}">${STATUS_LABELS[item.status] || item.status}</span>
      <span>${CATEGORY_LABELS[item.category] || item.category}</span>
      ${item.platform ? `<span>${item.platform}</span>` : ''}
      <span>${item.date || ''}</span>
    </div>
    ${fieldsHtml}
  `;

  detailContent.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyToClipboard(btn, decodeURIComponent(btn.dataset.copy)));
  });
}

function field(label, text) {
  return `
    <div class="field">
      <div class="field-header">
        <span class="field-label">${label}</span>
        <button class="copy-btn" data-copy="${encodeURIComponent(text)}">Копировать</button>
      </div>
      <div class="field-body">${escapeHtml(text)}</div>
    </div>`;
}

function timelineField(rows) {
  const allText = rows
    .map((r) => `${r.time || ''} — ${r.text || ''} | визуал: ${r.visual || ''} | эффект: ${r.effect || ''} | музыка: ${r.music || ''}`)
    .join('\n');

  const rowsHtml = rows
    .map((r) => {
      const rowText = `${r.time || ''} — ${r.text || ''} | визуал: ${r.visual || ''} | эффект: ${r.effect || ''} | музыка: ${r.music || ''}`;
      return `<tr>
        <td>${escapeHtml(r.time || '')}</td>
        <td>${escapeHtml(r.text || '')}</td>
        <td>${escapeHtml(r.visual || '')}</td>
        <td>${escapeHtml(r.effect || '')}</td>
        <td>${escapeHtml(r.music || '')}</td>
        <td><button class="row-copy" data-copy="${encodeURIComponent(rowText)}">копир.</button></td>
      </tr>`;
    })
    .join('');

  return `
    <div class="field">
      <div class="field-header">
        <span class="field-label">Таймкоды</span>
        <button class="copy-btn" data-copy="${encodeURIComponent(allText)}">Копировать всё</button>
      </div>
      <table class="timeline-table">
        <thead>
          <tr><th>Время</th><th>Текст</th><th>Визуал</th><th>Эффект</th><th>Музыка</th><th></th></tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
}

function copyToClipboard(btn, text) {
  const onSuccess = () => {
    const original = btn.textContent;
    btn.textContent = 'Скопировано!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove('copied');
    }, 1200);
  };

  const fallbackCopy = () => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (e) {
      alert('Не удалось скопировать автоматически. Текст:\n\n' + text);
    }
    document.body.removeChild(textarea);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(onSuccess).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

backBtn.addEventListener('click', () => {
  app.classList.remove('detail-open');
});

function init() {
  fetch('data.json')
    .then((r) => r.json())
    .then((data) => {
      allItems = data;
      buildFilters();
      renderList();
    })
    .catch((err) => {
      detailContent.innerHTML = `<p class="placeholder">Не удалось загрузить data.json: ${err}</p>`;
    });
}
