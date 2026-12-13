const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = __dirname;
const dataSource = fs.readFileSync(path.join(root, 'js', 'data.js'), 'utf8');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(`${dataSource}\nthis.MODELS = MODELS;`, sandbox);
const models = sandbox.MODELS;

const PRICES = {
  qashqai: [900000, 1950000],
  polo: [450000, 950000],
  octavia: [800000, 1800000],
  solaris: [800000, 1450000],
  sclass: [2500000, 5500000],
  bmw7: [2800000, 6500000],
  logan: [480000, 950000],
  vesta: [780000, 1250000],
  gtr: [6000000, 14000000],
  prado: [900000, 2200000],
  vaz2107: [80000, 250000],
  zeekr: [9500000, 14000000]
};

const GENERATIONS = {
  qashqai: [
    { years: '2013–2017', text: 'Первое поколение J11: 1.2 и 1.6 турбо, передний и полный привод.' },
    { years: '2017–2021', text: 'Рестайлинг: новая оптика, обновлённый салон, моторы без изменений.' },
    { years: '2021 — н. в.', text: 'Поколение J12: гибрид e-Power, полностью новая платформа.' }
  ],
  polo: [
    { years: '2010–2015', text: 'Седан для России на платформе PQ25, моторы 1.6.' },
    { years: '2015–2020', text: 'Рестайлинг: другая передняя часть, новый 1.6 на 110 л.с.' }
  ],
  octavia: [
    { years: '2013–2017', text: 'Поколение A7 на платформе MQB, турбомоторы 1.2–1.8.' },
    { years: '2017–2020', text: 'Рестайлинг с раздельными фарами, появился 2.0 TSI.' },
    { years: '2020 — н. в.', text: 'Поколение A8: другие моторы и салон, производство продолжается.' }
  ],
  solaris: [
    { years: '2017–2020', text: 'Второе поколение: моторы 1.4 и 1.6, автоматическая коробка.' },
    { years: '2020–2022', text: 'Рестайлинг: новая решётка и оптика. Производство Hyundai завершено в 2022 году.' }
  ],
  sclass: [
    { years: '2013–2017', text: 'Поколение W222: пневмоподвеска, моторы V6 и V8.' },
    { years: '2017–2020', text: 'Рестайлинг: новые фары Multibeam и обновлённая электроника.' }
  ],
  bmw7: [
    { years: '2015–2019', text: 'Поколение G11/G12: карбоновый кузов, моторы 730d–750i.' },
    { years: '2019–2022', text: 'Рестайлинг с огромной решёткой, обновлённый салон.' }
  ],
  logan: [
    { years: '2014–2018', text: 'Второе поколение: моторы 1.6 на 82 и 102 л.с.' },
    { years: '2018–2022', text: 'Рестайлинг с новым 1.6 на 113 л.с. Производство в России завершено в 2022 году.' }
  ],
  vesta: [
    { years: '2018–2022', text: 'Vesta Cross: универсал повышенной проходимости с обвесом.' },
    { years: '2022 — н. в.', text: 'Vesta NG: новая оптика и салон, производство продолжается.' }
  ],
  gtr: [
    { years: '1999–2000', text: 'Старт производства R34 с двигателем RB26DETT.' },
    { years: '2000–2002', text: 'Версии V-Spec II и Nür, усиленное шасси.' }
  ],
  prado: [
    { years: '1998–2002', text: 'Поколение 100: дизель 3.0 и бензиновый 4.7 V8.' },
    { years: '2002–2009', text: 'Рестайлинг: новый 4.0 V6, обновлённый салон.' }
  ],
  vaz2107: [
    { years: '1982–1990', text: 'Классическая «семёрка» с карбюраторным мотором 1.3–1.6.' },
    { years: '1990–2012', text: 'Инжекторные версии, выпуск завершён в 2012 году.' }
  ],
  zeekr: [
    { years: '2025 — н. в.', text: 'Премьера 9X: подзаряжаемый гибрид, версии от 898 до 1400 л.с.' }
  ]
};

const money = (value) => value.toLocaleString('ru-RU').replace(/\u00A0/g, ' ');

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
  return money(Math.round(power * row.rate));
};

const sprite = `<svg class="svg-sprite" aria-hidden="true" focusable="false">
    <symbol id="body-sedan" viewBox="0 0 160 64">
      <path d="M6 48 L8 41 C9 37 13 36 20 35 L36 32 C44 31 50 31 58 31 L86 21 C91 19 99 19 105 22 L124 31 L146 35 C151 36 154 39 154 44 L154 48 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M92 22 L99 30 H117 L123 23 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="40" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="126" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
    <symbol id="body-hatch" viewBox="0 0 160 64">
      <path d="M6 48 L8 41 C9 37 13 36 20 35 L34 32 C40 31 46 31 54 31 L80 21 C85 19 93 19 100 22 L118 31 L128 36 L128 48 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M86 22 L93 30 H110 L116 23 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="40" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="122" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
    <symbol id="body-liftback" viewBox="0 0 160 64">
      <path d="M6 48 L8 41 C9 37 13 36 20 35 L36 32 C44 31 50 31 58 31 L86 21 C91 19 99 19 105 22 L126 32 L146 41 L146 48 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M92 22 L99 30 H117 L123 23 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="40" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="126" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
    <symbol id="body-wagon" viewBox="0 0 160 64">
      <path d="M6 48 L8 41 C9 37 13 36 20 35 L34 32 C42 31 48 31 56 31 L82 21 C87 19 95 19 102 22 L128 31 C136 34 138 37 138 42 L138 48 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M88 22 L95 30 H120 L126 23 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="40" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="124" cy="48" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
    <symbol id="body-suv" viewBox="0 0 160 64">
      <path d="M6 46 L8 36 C9 31 13 30 20 29 L36 26 C44 25 50 25 58 25 L84 14 C89 12 97 12 104 15 L124 25 L146 29 C151 30 154 33 154 38 L154 46 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M90 15 L97 24 H120 L126 17 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="42" cy="47" r="10" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="126" cy="47" r="10" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
    <symbol id="body-coupe" viewBox="0 0 160 64">
      <path d="M6 50 L9 42 C11 38 15 37 22 36 L40 33 C46 32 50 32 56 32 L78 20 C83 18 89 18 94 20 L112 30 L144 37 C150 38 152 41 152 46 L152 50 Z" fill="rgba(255,255,255,.14)" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M84 21 L91 30 H105 L111 22 Z" fill="rgba(255,255,255,.5)"/>
      <circle cx="42" cy="50" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
      <circle cx="124" cy="50" r="9" fill="none" stroke="currentColor" stroke-width="3"/>
    </symbol>
  </svg>`;

const header = `<header class="site-header">
    <div class="container site-header__inner">
      <a class="logo" href="../index.html">
        <img class="logo__icon" src="../favicon.svg" alt="" width="34" height="34">
        <span class="logo__name">Авто<span>Гид</span></span>
      </a>
      <nav class="nav" aria-label="Основная навигация">
        <ul class="nav__list">
          <li><a class="nav__link" href="../index.html">Главная</a></li>
          <li><a class="nav__link" href="../catalog.html">Каталог</a></li>
          <li><a class="nav__link" href="../reviews.html">Обзоры</a></li>
          <li><a class="nav__link" href="../contacts.html">Контакты</a></li>
        </ul>
      </nav>
      <div class="site-header__actions">
        <a class="btn btn--primary btn--sm" href="../quiz.html">Подобрать авто</a>
        <button class="icon-btn" type="button" aria-label="Поиск по сайту" data-search-open>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
        </button>
        <a class="icon-btn" href="../compare.html" aria-label="Сравнение автомобилей"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9h13"/><path d="m14 6 3 3-3 3"/><path d="M20 15H7"/><path d="m10 12-3 3 3 3"/></svg></a>
        <a class="icon-btn icon-btn--badge icon-btn--fav" href="../account.html" aria-label="Избранное">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 20.4 4.6 12.9a4.7 4.7 0 0 1 6.6-6.6l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.6L12 20.4Z"/></svg>
          <span class="icon-btn__badge" data-fav-count hidden>0</span>
        </a>
        <button class="icon-btn icon-btn--badge" type="button" aria-label="Уведомления: 3 новых">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6"/><path d="M10.5 20a2 2 0 0 0 3 0"/></svg>
          <span class="icon-btn__badge">3</span>
        </button>
        <a class="icon-btn icon-btn--avatar" href="../account.html" aria-label="Личный кабинет">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="9" r="3.4"/><path d="M5.5 20c.9-3.6 3.4-5.5 6.5-5.5s5.6 1.9 6.5 5.5"/></svg>
        </a>
      </div>
    </div>
  </header>`;

const footer = `<footer class="site-footer">
    <div class="container">
      <div class="site-footer__grid">
        <div class="site-footer__brand">
          <a class="logo" href="../index.html">
            <img class="logo__icon" src="../favicon.svg" alt="" width="34" height="34">
            <span class="logo__name">Авто<span>Гид</span></span>
          </a>
          <p class="site-footer__text">Информационный сервис подбора автомобилей: характеристики, сравнения и расчёты. Не продаём машины и не размещаем объявления.</p>
        </div>
        <div>
          <p class="site-footer__title">Разделы</p>
          <ul class="site-footer__list">
            <li><a href="../index.html">Главная</a></li>
            <li><a href="../catalog.html">Каталог</a></li>
            <li><a href="../reviews.html">Обзоры</a></li>
            <li><a href="../contacts.html">Контакты</a></li>
          </ul>
        </div>
        <div>
          <p class="site-footer__title">Контакты</p>
          <ul class="site-footer__list">
            <li class="site-footer__line"><svg class="site-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg><span>Москва, проспект Вернадского, 78</span></li>
            <li><button class="site-footer__contact" type="button"><svg class="site-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6.4 3.5h3l1.5 3.7-2 1.4a10 10 0 0 0 5.5 5.5l1.4-2 3.7 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.4 5.7a2 2 0 0 1 2-2.2Z"/></svg>+7 (495) 123-45-67</button></li>
            <li class="site-footer__line"><svg class="site-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg><span>Пн–Пт, 10:00–19:00</span></li>
            <li><button class="site-footer__contact" type="button"><svg class="site-footer__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>hello@autogid.example</button></li>
            <li class="site-footer__socials">
              <button class="site-footer__social" type="button" aria-label="АвтоГид в Telegram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.7 3.3 2.9 10.6c-.9.3-.9 1.5.1 1.8l4.6 1.4 1.7 5.4c.2.7 1.1.9 1.6.3l2.4-2.5 4.4 3.2c.6.4 1.4.1 1.6-.6l3-14.6c.2-.9-.7-1.6-1.6-1.2zM9.4 13.6l8.3-5.6-6.6 6.6-.3 2.7-1.4-3.7z"/></svg></button>
              <button class="site-footer__social" type="button" aria-label="АвтоГид во ВКонтакте"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><text x="12" y="16.5" text-anchor="middle" font-size="10" font-weight="700" font-family="Arial, sans-serif">VK</text></svg></button>
            </li>
          </ul>
        </div>
      </div>
      <div class="site-footer__bottom">
        <p>© 2026 АвтоГид. Все права защищены.</p>
        <p><a href="../contacts.html#privacy">Политика конфиденциальности</a></p>
        <p><a href="https://github.com/OikonoMike/kr2-bootstrap-shop#фотографии-моделей" target="_blank" rel="noopener">Фото моделей: Wikimedia Commons</a></p>
      </div>
    </div>
  </footer>`;

const engineRows = (model) => model.engines
  .map((engine) => `                <tr>
                  <td>${engine.name}</td>
                  <td>${engine.power} л.с.</td>
                  <td>${engine.fuel}</td>
                  <td>${engine.consumption.toFixed(1)} л</td>
                  <td>${taxFor(engine.power)} ₽</td>
                </tr>`)
  .join('\n');

const relatedCards = (model) => {
  const peers = models
    .filter((item) => item.id !== model.id && item.klass === model.klass)
    .slice(0, 3);
  const fallback = models.filter((item) => item.id !== model.id).slice(0, 3);
  const list = peers.length ? peers : fallback;

  return list.map((item) => `            <div class="col-12 col-md-6 col-lg-4">
              <article class="card h-100">
                <div class="card__media" style="--media-a:#1d2b4a;--media-b:#3f6699">
                  <img class="card__media-img" src="../images/models/${item.id}.jpg" alt="${item.name}" width="900" height="506">
                  <span class="card__year">${item.years}</span>
                </div>
                <div class="card__body">
                  <h3 class="card__title"><a href="${item.id}.html">${item.name}</a></h3>
                  <div class="card__meta">
                    <span class="chip">${item.bodyName}</span>
                    <span class="chip">${item.drive}</span>
                  </div>
                </div>
              </article>
            </div>`).join('\n');
};

const pagesDir = path.join(root, 'models');
if (!fs.existsSync(pagesDir)) {
  fs.mkdirSync(pagesDir);
}

for (const model of models) {
  const [min, max] = PRICES[model.id];
  const brandName = model.name.split(' ')[0];
  const modelName = model.name.split(' ').slice(1).join(' ') || '—';
  const fuelList = [...new Set(model.engines.map((item) => item.fuel))].join(', ');
  const firstEngine = model.engines.reduce((min, item) => (item.power < min.power ? item : min), model.engines[0]);
  const lastEngine = model.engines.reduce((max, item) => (item.power > max.power ? item : max), model.engines[0]);
  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${model.name}: характеристики, моторы, расход и ориентировочные цены на вторичном рынке.">
  <title>${model.name} — АвтоГид</title>
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <script>
    try {
      var savedTheme = JSON.parse(localStorage.getItem('autogid:theme'));
      if (savedTheme === 'dark') document.documentElement.dataset.theme = 'dark';
    } catch (error) {}
  </script>
  <link rel="stylesheet" href="../vendor/bootstrap.min.css">
  <link rel="stylesheet" href="../css/style.css?v=25">
</head>
<body>
  ${sprite}

  <a class="skip-link" href="#main">Перейти к содержимому</a>

  ${header}

  <main id="main" data-model-page="${model.id}">
    <section class="page-head">
      <div class="container">
        <ul class="breadcrumbs">
          <li><a href="../index.html">Главная</a></li>
          <li><a href="../catalog.html">Каталог</a></li>
          <li>${model.name}</li>
        </ul>
        <h1 class="page-head__title">${model.name}</h1>
        <p class="page-head__lead">${model.bodyName.toLowerCase()}, ${model.drive.toLowerCase()} привод. Годы выпуска: ${model.years} Ниже — все моторы и ориентировочные цены.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="row g-4 align-items-stretch">
          <div class="col-12 col-lg-7">
            <div class="model-cover">
              <img class="model-cover__img" src="../images/models/${model.id}.jpg" alt="${model.name}" width="900" height="506">
              <span class="badge">${model.bodyName}</span>
            </div>
          </div>
          <div class="col-12 col-lg-5">
            <div class="panel h-100">
              <h2 class="panel__title">Коротко о модели</h2>
              <dl class="model-facts">
                <div><dt>Кузов</dt><dd>${model.bodyName}</dd></div>
                <div><dt>Привод</dt><dd>${model.drive}</dd></div>
                <div><dt>Годы выпуска</dt><dd>${model.years}</dd></div>
                <div><dt>Моторов в базе</dt><dd>${model.engines.length}</dd></div>
                <div><dt>Мест</dt><dd>${model.seats}</dd></div>
              </dl>
              ${model.note ? `<p class="model-note">${model.note}</p>` : ''}
              <div class="model-price">
                <p class="model-price__label">Ориентировочная цена на вторичке</p>
                <p class="model-price__value">${money(min)} – ${money(max)} ₽</p>
                <p class="model-price__note">По данным auto.ru и Дрома, декабрь 2026. Цена зависит от года, пробега и состояния.</p>
              </div>
              <div class="filters__actions">
                <button class="btn btn--primary" type="button" data-compare="${model.id}">Сравнить</button>
                <button class="fav-btn" type="button" data-fav="${model.id}" aria-pressed="false" aria-label="Добавить в избранное" title="В избранное"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 20.4 4.6 12.9a4.7 4.7 0 0 1 6.6-6.6l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.6L12 20.4Z"/></svg></button>
                <a class="btn btn--ghost" href="../quiz.html">Подобрать похожее</a>
              </div>
            </div>
          </div>
        </div>

        <div class="model-block">
          <h2 class="section__title">Характеристики</h2>
          <div class="table-wrap">
            <table class="compare-table">
              <caption class="visually-hidden">Характеристики ${model.name}</caption>
              <tbody>
                <tr><th scope="row">Марка</th><td>${brandName}</td></tr>
                <tr><th scope="row">Модель</th><td>${modelName}</td></tr>
                <tr><th scope="row">Кузов</th><td>${model.bodyName}</td></tr>
                <tr><th scope="row">Привод</th><td>${model.drive}</td></tr>
                <tr><th scope="row">Годы выпуска</th><td>${model.years}</td></tr>
                <tr><th scope="row">Моторов в базе</th><td>${model.engines.length}</td></tr>
                <tr><th scope="row">Топливо</th><td>${fuelList}</td></tr>
                <tr><th scope="row">Мощность</th><td>${model.power[0]}–${model.power[1]} л.с.</td></tr>
                <tr><th scope="row">Расход</th><td>${model.consumption[0].toFixed(1)}–${model.consumption[1].toFixed(1)} л на 100 км</td></tr>
                <tr><th scope="row">Базовый мотор</th><td>${firstEngine.name}, ${firstEngine.power} л.с., ${firstEngine.fuel.toLowerCase()}</td></tr>
                <tr><th scope="row">Самый мощный мотор</th><td>${lastEngine.name}, ${lastEngine.power} л.с., ${lastEngine.fuel.toLowerCase()}</td></tr>
                <tr><th scope="row">Мест</th><td>${model.seats}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="model-block">
          <h2 class="section__title">Двигатели</h2>
          <p class="section__lead">Все моторы, которые ставились на модель. Мощность и расход — паспортные, для смешанного цикла.</p>
          <div class="table-wrap">
            <table class="compare-table">
              <thead>
                <tr>
                  <th scope="col">Двигатель</th>
                  <th scope="col">Мощность</th>
                  <th scope="col">Топливо</th>
                  <th scope="col">Расход</th>
                  <th scope="col">Налог в год</th>
                </tr>
              </thead>
              <tbody>
${engineRows(model)}
              </tbody>
            </table>
          </div>
        </div>

        <div class="model-block">
          <h2 class="section__title">Поколения</h2>
          <ol class="timeline">
            ${(GENERATIONS[model.id] || []).map((item) => `
            <li class="timeline__item">
              <span class="timeline__years">${item.years}</span>
              <span class="timeline__text">${item.text}</span>
            </li>`).join('')}
          </ol>
        </div>

        <div class="model-block">
          <h2 class="section__title">Что учитывать при выборе</h2>
          <div class="faq">
            <details>
              <summary>Какой мотор выбрать для города</summary>
              <p class="faq__answer">Для города хватает младшего мотора: расход ниже, налог и страховка меньше. Топовый вариант имеет смысл, если часто ездите по трассе с загрузкой.</p>
            </details>
            <details>
              <summary>Сколько стоит содержание</summary>
              <p class="faq__answer">Прикинуть затраты на топливо, ТО и налог можно в калькуляторе стоимости владения — он считает по вашему пробегу и цене топлива.</p>
            </details>
            <details>
              <summary>Почему цена указана диапазоном</summary>
              <p class="faq__answer">Разброс зависит от года выпуска, пробега, комплектации и состояния. Диапазон показывает рынок целиком, а не конкретное объявление.</p>
            </details>
          </div>
        </div>

        <div class="model-block">
          <h2 class="section__title">Другие модели</h2>
          <div class="row g-4">
${relatedCards(model)}
          </div>
        </div>
      </div>
    </section>
  </main>

  ${footer}

  <script src="../js/data.js?v=12"></script>
  <script src="../js/app.js?v=15"></script>
  <script src="../vendor/bootstrap.bundle.min.js"></script>
</body>
</html>
`;

  fs.writeFileSync(path.join(pagesDir, `${model.id}.html`), html, 'utf8');
}

console.log(`Сгенерировано страниц: ${models.length}`);
