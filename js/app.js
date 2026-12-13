const STORE_KEYS = {
  favorites: 'autogid:favorites',
  compare: 'autogid:compare',
  notes: 'autogid:notes',
  history: 'autogid:history'
};

const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
};

const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    /* хранилище недоступно — работаем в памяти */
  }
};

const State = {
  get favorites() {
    return readStore(STORE_KEYS.favorites, []);
  },
  set favorites(list) {
    writeStore(STORE_KEYS.favorites, list);
    document.dispatchEvent(new CustomEvent('autogid:change'));
  },
  get compare() {
    return readStore(STORE_KEYS.compare, []);
  },
  set compare(list) {
    writeStore(STORE_KEYS.compare, list);
    document.dispatchEvent(new CustomEvent('autogid:change'));
  },
  get notes() {
    return readStore(STORE_KEYS.notes, {});
  },
  set notes(value) {
    writeStore(STORE_KEYS.notes, value);
  },
  get history() {
    return readStore(STORE_KEYS.history, []);
  },
  pushHistory(id) {
    const list = this.history.filter((item) => item !== id);
    list.unshift(id);
    writeStore(STORE_KEYS.history, list.slice(0, 6));
  }
};

const showToast = (text) => {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translate(-50%,16px);z-index:400;display:flex;align-items:center;gap:12px;max-width:calc(100% - 32px);padding:14px 16px;border-radius:16px;background:#0e1526;color:#fff;box-shadow:0 18px 40px rgba(0,0,0,.35);opacity:0;transition:opacity .2s ease,transform .2s ease';
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <span class="toast__icon" aria-hidden="true">!</span>
    <span class="toast__text"></span>
    <button class="toast__close" type="button" aria-label="Закрыть">×</button>`;
  toast.querySelector('.toast__text').textContent = text;
  document.body.appendChild(toast);

  const hide = () => {
    toast.classList.remove('is-visible');
    toast.style.opacity = '0';
    window.setTimeout(() => toast.remove(), 250);
  };

  toast.querySelector('.toast__close').addEventListener('click', hide);
  void toast.offsetHeight;
  toast.classList.add('is-visible');
  toast.style.opacity = '1';
  toast.style.transform = 'translate(-50%, 0)';
  window.setTimeout(hide, 4500);
};

const modelById = (id) => (typeof MODELS !== 'undefined' ? MODELS.find((item) => item.id === id) : null);

const formatMoney = (value) => `${Math.round(value).toLocaleString('ru-RU').replace(/\u00A0/g, ' ')} ₽`;

const powerText = (model) => (model.power[0] === model.power[1]
  ? `${model.power[0]} л.с.`
  : `${model.power[0]}–${model.power[1]} л.с.`);

const consumptionText = (model) => (model.consumption[0] === model.consumption[1]
  ? `${model.consumption[0].toFixed(1)} л`
  : `${model.consumption[0].toFixed(1)}–${model.consumption[1].toFixed(1)} л`);

const TAX_RATES = [
  { limit: 100, rate: 12 },
  { limit: 125, rate: 25 },
  { limit: 150, rate: 35 },
  { limit: 175, rate: 45 },
  { limit: 200, rate: 50 },
  { limit: 225, rate: 65 },
  { limit: 250, rate: 75 },
  { limit: Infinity, rate: 150 }
];

const taxFor = (power) => {
  const row = TAX_RATES.find((item) => power <= item.limit);
  return power * row.rate;
};

const toggleFavorite = (id) => {
  const list = State.favorites.slice();
  const index = list.indexOf(id);
  if (index >= 0) {
    list.splice(index, 1);
  } else {
    list.push(id);
  }
  State.favorites = list;
  return index < 0;
};

const toggleCompare = (id) => {
  const list = State.compare.slice();
  const index = list.indexOf(id);
  if (index >= 0) {
    list.splice(index, 1);
    State.compare = list;
    return { added: false };
  }
  if (list.length >= 3) {
    return { added: false, limit: true };
  }
  list.push(id);
  State.compare = list;
  return { added: true };
};

/* Избранное и сравнение на карточках */

const syncCardButtons = () => {
  const favorites = State.favorites;
  const compare = State.compare;

  document.querySelectorAll('[data-fav]').forEach((button) => {
    const active = favorites.includes(button.dataset.fav);
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    const label = active ? 'Убрать из избранного' : 'Добавить в избранное';
    button.setAttribute('aria-label', label);
    button.setAttribute('title', active ? 'В избранном' : 'В избранное');
  });

  document.querySelectorAll('[data-compare]').forEach((button) => {
    const active = compare.includes(button.dataset.compare);
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? 'Убрать из сравнения' : 'Добавить в сравнение');
    button.setAttribute('title', active ? 'В сравнении' : 'Сравнить');
  });

  document.querySelectorAll('[data-compare-count]').forEach((node) => {
    node.textContent = String(compare.length);
  });

  document.querySelectorAll('[data-fav-count]').forEach((node) => {
    node.textContent = String(favorites.length);
    node.hidden = favorites.length === 0;
  });

  document.querySelectorAll('.icon-btn--fav').forEach((link) => {
    link.setAttribute('aria-label', `Избранное: ${favorites.length}`);
  });
};

const bindCards = () => {
  document.addEventListener('click', (event) => {
    const fav = event.target.closest('[data-fav]');
    if (fav) {
      event.preventDefault();
      toggleFavorite(fav.dataset.fav);
      return;
    }

    const cmp = event.target.closest('[data-compare]');
    if (cmp) {
      event.preventDefault();
      const result = toggleCompare(cmp.dataset.compare);
      if (result.limit) {
        showToast('В сравнении уже три модели. Уберите одну, чтобы добавить новую.');
      }
    }
  });

  document.addEventListener('autogid:change', syncCardButtons);
};

/* Фильтры каталога */

const bindCatalog = () => {
  const form = document.querySelector('[data-catalog-filters]');
  if (!form) return;

  const cards = [...document.querySelectorAll('[data-model-card]')];
  const counter = document.querySelector('[data-catalog-count]');
  const empty = document.querySelector('[data-catalog-empty]');

  const apply = () => {
    const body = form.querySelector('[name="body"]').value;
    const drive = form.querySelector('[name="drive"]').value;
    const sort = form.querySelector('[name="sort"]').value;
    let visible = 0;

    cards.forEach((card) => {
      const matchBody = !body || card.dataset.body === body;
      const matchDrive = !drive || card.dataset.drive.includes(drive);
      const show = matchBody && matchDrive;
      card.hidden = !show;
      if (show) visible += 1;
    });

    const sorted = cards.slice().sort((a, b) => {
      if (sort === 'consumption') return Number(a.dataset.consumption) - Number(b.dataset.consumption);
      if (sort === 'year') return Number(b.dataset.year) - Number(a.dataset.year);
      return 0;
    });

    const grid = document.querySelector('[data-catalog-grid]');
    if (grid) sorted.forEach((card) => grid.appendChild(card));

    if (counter) counter.textContent = String(visible);
    if (empty) empty.hidden = visible !== 0;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    apply();
  });

  form.addEventListener('reset', () => {
    window.setTimeout(apply, 0);
  });
};

/* Модальное окно поиска */

const buildSearch = () => {
  if (document.querySelector('[data-search-modal]')) return;

  const modal = document.createElement('div');
  modal.className = 'search-modal';
  modal.dataset.searchModal = '';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="search-modal__backdrop" data-search-close></div>
    <div class="search-modal__dialog" role="dialog" aria-modal="true" aria-label="Поиск по сайту">
      <div class="search-modal__head">
        <input class="input search-modal__input" type="search" placeholder="Модель или обзор" data-search-input aria-label="Поиск">
        <button class="icon-btn search-modal__close" type="button" data-search-close aria-label="Закрыть поиск">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>
      <ul class="search-modal__results" data-search-results></ul>
    </div>`;
  document.body.appendChild(modal);

  const input = modal.querySelector('[data-search-input]');
  const results = modal.querySelector('[data-search-results]');

  const render = (query) => {
    const value = query.trim().toLowerCase();
    const base = window.location.pathname.includes('/models/') ? '../' : '';
    const pages = [
      { label: 'Каталог', href: `${base}catalog.html`, hint: 'Все модели и фильтры' },
      { label: 'Сравнение', href: `${base}compare.html`, hint: 'До трёх моделей рядом' },
      { label: 'Обзоры', href: `${base}reviews.html`, hint: 'Статьи о моделях' },
      { label: 'Калькулятор', href: `${base}calculator.html`, hint: 'Стоимость владения' },
      { label: 'Квиз', href: `${base}quiz.html`, hint: 'Подбор за две минуты' }
    ];
    const models = (typeof MODELS !== 'undefined' ? MODELS : [])
      .filter((model) => !value || model.name.toLowerCase().includes(value))
      .slice(0, 8);
    const matchedPages = pages.filter((page) => !value || page.label.toLowerCase().includes(value));

    const modelsHtml = models.length
      ? `<li class="search-group">Модели</li>${models.map((model) => `
        <li>
          <a class="search-result" href="${base}models/${model.id}.html">
            <img class="search-result__thumb" src="${base}images/models/${model.id}.jpg" alt="" width="72" height="48">
            <span class="search-result__text">
              <span class="search-result__title">${model.name}</span>
              <span class="search-result__meta">${model.bodyName} · ${powerText(model)} · ${model.years}</span>
            </span>
          </a>
        </li>`).join('')}`
      : '';

    const pagesHtml = matchedPages.length
      ? `<li class="search-group">Страницы</li>${matchedPages.map((page) => `
        <li>
          <a class="search-result" href="${page.href}">
            <span class="search-result__text">
              <span class="search-result__title">${page.label}</span>
              <span class="search-result__meta">${page.hint}</span>
            </span>
          </a>
        </li>`).join('')}`
      : '';

    results.innerHTML = modelsHtml || pagesHtml
      ? modelsHtml + pagesHtml
      : '<li class="search-empty">Ничего не нашлось. Попробуйте другое название.</li>';
  };

  const open = () => {
    modal.hidden = false;
    document.body.classList.add('is-locked');
    input.value = '';
    render('');
    window.setTimeout(() => input.focus(), 10);
  };

  const close = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
  };

  document.querySelectorAll('[data-search-open]').forEach((button) => {
    button.addEventListener('click', open);
  });

  modal.querySelectorAll('[data-search-close]').forEach((node) => {
    node.addEventListener('click', close);
  });

  input.addEventListener('input', () => render(input.value));

  input.addEventListener('keydown', (event) => {
    const links = Array.from(results.querySelectorAll('a.search-result'));
    if (!links.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      links[0].click();
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      links[0].focus();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) close();
  });
};

/* Страница сравнения */

const bindComparePage = () => {
  const root = document.querySelector('[data-compare-root]');
  if (!root) return;

  const params = new URLSearchParams(window.location.search);
  const fromLink = params.get('ids');

  if (fromLink) {
    const ids = fromLink.split(',').map((item) => item.trim()).filter(Boolean).slice(0, 3);
    if (ids.length && ids.every((id) => modelById(id))) {
      State.compare = ids;
    }
  }

  const selected = readStore('autogid:compareEngines', {}) || {};
  const engineOf = (model) => model.engines[selected[model.id] || 0];

  const render = () => {
    const ids = State.compare;
    const models = ids.map(modelById).filter(Boolean);

    if (models.length < 1) {
      root.innerHTML = `
        <div class="panel">
          <h2 class="panel__title">Пока ничего не выбрано</h2>
          <p class="panel__lead">Добавьте до трёх моделей в каталоге — они появятся здесь автоматически.</p>
          <div class="filters__actions">
            <a class="btn btn--primary" href="catalog.html">Перейти в каталог</a>
          </div>
        </div>`;
      return;
    }

    const rows = [
      { label: 'Кузов', value: (model) => model.bodyName, better: null },
      { label: 'Привод', value: (model) => model.drive, better: null },
      { label: 'Мощность', value: (model) => `${engineOf(model).power} л.с.`, better: 'max', pick: (model) => engineOf(model).power },
      { label: 'Расход', value: (model) => `${engineOf(model).consumption.toFixed(1)} л`, better: 'min', pick: (model) => engineOf(model).consumption },
      { label: 'Налог в год', value: (model) => formatMoney(taxFor(engineOf(model).power)), better: null },
      { label: 'Годы выпуска', value: (model) => model.years, better: null }
    ];

    const head = models.map((model) => {
      const options = model.engines.map((engine, index) => `<option value="${index}"${index === (selected[model.id] || 0) ? ' selected' : ''}>${engine.name}</option>`).join('');
      const engineSelect = model.engines.length > 1
        ? `<select class="select compare-engine" data-compare-engine="${model.id}" aria-label="Двигатель ${model.name}">${options}</select>`
        : '';
      return `<th scope="col"><div class="compare-head"><span>${model.name}</span><button class="compare-remove" type="button" data-compare-remove="${model.id}" aria-label="Убрать ${model.name} из сравнения">×</button></div>${engineSelect}</th>`;
    }).join('');
    const body = rows.map((row) => {
      let bestIndex = -1;
      if (row.better) {
        const values = models.map(row.pick);
        const target = row.better === 'max' ? Math.max(...values) : Math.min(...values);
        if (values.filter((value) => value === target).length < models.length) {
          bestIndex = values.indexOf(target);
        }
      }
      const cells = models.map((model, index) => `<td class="${index === bestIndex ? 'is-best' : ''}">${row.value(model)}</td>`).join('');
      return `<tr><th scope="row">${row.label}</th>${cells}</tr>`;
    }).join('');

    root.innerHTML = `
      <div class="table-wrap">
        <table class="compare-table">
          <thead><tr><th scope="col">Характеристика</th>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
      <div class="filters__actions">
        <button class="btn btn--ghost btn--sm" type="button" data-compare-clear>Очистить сравнение</button>
        <button class="btn btn--ghost btn--sm" type="button" data-compare-export>Скачать таблицу</button>
        <button class="btn btn--ghost btn--sm" type="button" data-compare-copy>Скопировать ссылку</button>
      </div>`;

    root.querySelectorAll('[data-compare-engine]').forEach((select) => {
      select.addEventListener('change', () => {
        selected[select.dataset.compareEngine] = Number(select.value);
        writeStore('autogid:compareEngines', selected);
        render();
      });
    });
  };

  document.addEventListener('click', (event) => {
    const remove = event.target.closest('[data-compare-remove]');
    if (remove) {
      State.compare = State.compare.filter((id) => id !== remove.dataset.compareRemove);
      return;
    }

    if (event.target.closest('[data-compare-clear]')) {
      State.compare = [];
      return;
    }

    if (event.target.closest('[data-compare-export]')) {
      const models = State.compare.map(modelById).filter(Boolean);
      const header = ['Характеристика', ...models.map((model) => model.name)].join(';');
      const lines = [
        header,
        ['Кузов', ...models.map((model) => model.bodyName)].join(';'),
        ['Привод', ...models.map((model) => model.drive)].join(';'),
        ['Двигатель', ...models.map((model) => engineOf(model).name)].join(';'),
        ['Мощность, л.с.', ...models.map((model) => engineOf(model).power)].join(';'),
        ['Расход, л', ...models.map((model) => engineOf(model).consumption.toFixed(1))].join(';'),
        ['Налог в год, ₽', ...models.map((model) => taxFor(engineOf(model).power))].join(';'),
        ['Годы выпуска', ...models.map((model) => model.years)].join(';')
      ];
      const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'autogid-compare.csv';
      link.click();
      URL.revokeObjectURL(link.href);
      return;
    }

    if (event.target.closest('[data-compare-copy]')) {
      const url = `${window.location.origin}${window.location.pathname}?ids=${State.compare.join(',')}`;
      const button = event.target.closest('[data-compare-copy]');
      const done = () => {
        button.textContent = 'Ссылка скопирована';
        window.setTimeout(() => { button.textContent = 'Скопировать ссылку'; }, 2000);
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url).then(done, done);
      } else {
        done();
      }
    }
  });

  document.addEventListener('autogid:change', render);
  render();
};

/* Личный кабинет */

const bindAccount = () => {
  const root = document.querySelector('[data-account]');
  if (!root) return;

  const tabs = root.querySelectorAll('[data-account-tab]');
  const panels = root.querySelectorAll('[data-account-panel]');

  tabs.forEach((tab) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      tabs.forEach((item) => item.classList.toggle('tabs__link--active', item === tab));
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.accountPanel !== tab.dataset.accountTab;
      });
    });
  });

  const renderFav = () => {
    const favorites = State.favorites.map(modelById).filter(Boolean);
    root.querySelector('[data-account-fav]').innerHTML = favorites.length
      ? `<div class="saved-grid">${favorites.map((model) => `
        <article class="card saved-card">
          <a class="card__media" href="models/${model.id}.html">
            <img class="card__media-img" src="images/models/${model.id}.jpg" alt="${model.name}" width="900" height="506">
            <span class="card__year">${model.years}</span>
          </a>
          <div class="card__body">
            <h3 class="card__title"><a href="models/${model.id}.html">${model.name}</a></h3>
            <div class="card__meta">
              <span class="chip">${model.bodyName}</span>
              <span class="chip">${model.drive}</span>
            </div>
            <label class="field saved-item__note-field">
              <span class="field__label">Моя заметка</span>
              <input class="input" type="text" value="${(State.notes[model.id] || '').replace(/"/g, '&quot;')}" placeholder="Что проверить перед покупкой" data-note="${model.id}">
            </label>
          </div>
          <div class="card__actions">
            <a class="btn btn--ghost btn--sm" href="models/${model.id}.html">К модели</a>
            <button class="fav-btn is-active" type="button" data-fav="${model.id}" aria-pressed="true" aria-label="Убрать из избранного" title="В избранном"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 20.4 4.6 12.9a4.7 4.7 0 0 1 6.6-6.6l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.6L12 20.4Z"/></svg></button>
          </div>
        </article>`).join('')}</div>`
      : '<p class="panel__lead">Пока пусто. Добавьте модели в каталоге — они появятся здесь.</p>';
  };

  const renderCompare = () => {
    const models = State.compare.map(modelById).filter(Boolean);
    root.querySelector('[data-account-compare]').innerHTML = models.length
      ? `<ul class="saved-list">${models.map((model) => `
          <li class="saved-item">
            <div class="saved-item__main">
              <h3 class="saved-item__title">${model.name}</h3>
              <p class="saved-item__meta">${powerText(model)} · ${consumptionText(model)}</p>
            </div>
            <a class="btn btn--ghost btn--sm" href="compare.html">К сравнению</a>
          </li>`).join('')}</ul>`
      : '<p class="panel__lead">Сравнение пустое. Отметьте модели кнопкой «Сравнить».</p>';
  };

  const renderHistory = () => {
    const models = State.history.map(modelById).filter(Boolean);
    root.querySelector('[data-account-history]').innerHTML = models.length
      ? `<ul class="saved-list">${models.map((model) => `
          <li class="saved-item">
            <div class="saved-item__main">
              <h3 class="saved-item__title"><a href="models/${model.id}.html">${model.name}</a></h3>
              <p class="saved-item__meta">${model.bodyName} · ${model.years}</p>
            </div>
          </li>`).join('')}</ul>`
      : '<p class="panel__lead">История пуста. Откройте любую модель из каталога.</p>';
  };

  const renderAll = () => {
    renderFav();
    renderCompare();
    renderHistory();
    root.querySelectorAll('[data-account-count-fav]').forEach((node) => { node.textContent = State.favorites.length; });
    root.querySelectorAll('[data-account-count-compare]').forEach((node) => { node.textContent = State.compare.length; });
    root.querySelectorAll('[data-account-count-history]').forEach((node) => { node.textContent = State.history.length; });
  };

  root.addEventListener('input', (event) => {
    const note = event.target.closest('[data-note]');
    if (!note) return;
    const notes = State.notes;
    notes[note.dataset.note] = note.value;
    State.notes = notes;
  });

  document.addEventListener('autogid:change', renderAll);
  renderAll();
};

/* Калькулятор стоимости владения */

const bindCalculator = () => {
  const form = document.querySelector('[data-calculator]');
  if (!form) return;

  const output = {
    fuel: document.querySelector('[data-calc-fuel]'),
    service: document.querySelector('[data-calc-service]'),
    tax: document.querySelector('[data-calc-tax]'),
    total: document.querySelector('[data-calc-total]'),
    five: document.querySelector('[data-calc-five]')
  };

  const field = (name) => Number(form.querySelector(`[name="${name}"]`).value) || 0;
  const inputs = [...form.querySelectorAll('[name]')];

  const saved = readStore('autogid:calculator', null);
  if (saved) {
    inputs.forEach((input) => {
      if (saved[input.name] !== undefined) input.value = saved[input.name];
    });
  }

  const persist = () => {
    const data = {};
    inputs.forEach((input) => { data[input.name] = input.value; });
    writeStore('autogid:calculator', data);
  };

  const recalc = () => {
    const fuel = (field('consumption') * field('mileage') / 100) * field('fuelPrice');
    const service = field('service');
    const tax = field('tax');
    const total = fuel + service + tax;

    output.fuel.textContent = formatMoney(fuel);
    output.service.textContent = formatMoney(service);
    output.tax.textContent = formatMoney(tax);
    output.total.textContent = formatMoney(total);
    output.five.textContent = `За пять лет — около ${formatMoney(total * 5)}`;
  };

  form.addEventListener('input', () => { persist(); recalc(); });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    recalc();
  });
  recalc();
};

/* История просмотров на странице модели */

const trackModelPage = () => {
  const page = document.querySelector('[data-model-page]');
  if (!page) return;
  State.pushHistory(page.dataset.modelPage);
};

/* Уведомления в шапке */

const buildNotifications = () => {
  const bell = document.querySelector('.site-header__actions button[aria-label^="Уведомления"]');
  if (!bell || document.getElementById('header-notifications')) return;

  const base = window.location.pathname.includes('/models/') ? '../' : '';
  const panel = document.createElement('div');
  panel.className = 'notifications';
  panel.id = 'header-notifications';
  panel.hidden = true;
  panel.innerHTML = `
    <div class="notifications__head">
      <p>Уведомления</p>
      <span>3 новых</span>
    </div>
    <ul class="notifications__list">
      <li>
        <a class="notifications__item" href="${base}reviews.html">
          <span class="notifications__dot" aria-hidden="true"></span>
          <span>
            <strong>Новый обзор BMW 7-серии G11</strong>
            <small>Что проверить в подвеске и салоне перед покупкой</small>
          </span>
        </a>
      </li>
      <li>
        <a class="notifications__item" href="${base}reviews.html">
          <span class="notifications__dot" aria-hidden="true"></span>
          <span>
            <strong>Разбор Zeekr 9X Hyper</strong>
            <small>Расход, запас хода и стоимость обслуживания</small>
          </span>
        </a>
      </li>
      <li>
        <a class="notifications__item" href="${base}reviews.html">
          <span class="notifications__dot" aria-hidden="true"></span>
          <span>
            <strong>Обновили обзор Nissan Qashqai</strong>
            <small>Добавили моторы и актуальные цены</small>
          </span>
        </a>
      </li>
    </ul>
    <a class="notifications__all" href="${base}reviews.html">Все обзоры →</a>`;

  bell.setAttribute('aria-expanded', 'false');
  bell.setAttribute('aria-controls', 'header-notifications');
  bell.insertAdjacentElement('afterend', panel);

  const close = () => {
    panel.hidden = true;
    bell.setAttribute('aria-expanded', 'false');
  };

  bell.addEventListener('click', (event) => {
    event.stopPropagation();
    panel.hidden = !panel.hidden;
    bell.setAttribute('aria-expanded', String(!panel.hidden));
  });

  panel.addEventListener('click', (event) => event.stopPropagation());

  document.addEventListener('click', () => {
    if (!panel.hidden) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) close();
  });
};

/* Инициализация */

/* Кнопка «Наверх» */

const buildToTop = () => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'to-top';
  button.setAttribute('aria-label', 'Наверх');
  button.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 19V6"/><path d="M6 12l6-6 6 6"/></svg>';
  document.body.appendChild(button);

  const sync = () => {
    button.classList.toggle('is-visible', window.scrollY > 420);
  };

  button.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', sync, { passive: true });
  sync();
};

/* Анимация-счётчик «АвтоГид в цифрах» */

const buildCounters = () => {
  const nodes = Array.from(document.querySelectorAll('[data-count]'));
  if (!nodes.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const run = (node) => {
    if (node.dataset.counted === 'true') return;
    node.dataset.counted = 'true';
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target)) return;
    if (reduce) {
      node.textContent = String(target);
      return;
    }
    const duration = 1100;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        node.textContent = String(target);
      }
    };
    window.requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    nodes.forEach(run);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  nodes.forEach((node) => observer.observe(node));
};

document.addEventListener('DOMContentLoaded', () => {
  buildSearch();
  bindCards();
  syncCardButtons();
  bindCatalog();
  bindComparePage();
  bindAccount();
  bindCalculator();
  trackModelPage();
  buildToTop();
  buildCounters();
  buildNotifications();
});

/* Тема */

const THEME_KEY = 'autogid:theme';
const currentTheme = () => readStore(THEME_KEY, 'light');

document.documentElement.dataset.theme = currentTheme();

const flashTheme = () => {
  const flash = document.createElement('div');
  flash.className = 'theme-flash';
  document.body.appendChild(flash);
  window.setTimeout(() => flash.remove(), 900);
};

const buildThemeToggle = () => {
  const actions = document.querySelector('.site-header__actions');
  if (!actions || actions.querySelector('.theme-toggle')) return;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'icon-btn theme-toggle';
  button.setAttribute('aria-label', 'Переключить тему');
  button.innerHTML = `
    <svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19"/></svg>
    <svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>`;

  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    writeStore(THEME_KEY, next);
    flashTheme();
  });

  const search = actions.querySelector('[data-search-open]');
  actions.insertBefore(button, search || actions.firstChild);
};

buildThemeToggle();
