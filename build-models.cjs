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

const money = (value) => value.toLocaleString('ru-RU').replace(/\u00A0/g, ' ');

const sprite = `<svg class="svg-sprite" aria-hidden="true" focusable="false">
    <symbol id="body-sedan" viewBox="0 0 160 64">
      <path d="M8 46 L12 37 Q15 33 26 33 H66 L86 23 H108 Q117 23 123 32 L148 36 L152 46 Z"/>
      <path d="M96 33 L104 24 H116 L122 33"/>
      <circle cx="36" cy="48" r="7"/>
      <circle cx="124" cy="48" r="7"/>
    </symbol>
    <symbol id="body-hatch" viewBox="0 0 160 64">
      <path d="M8 46 L12 37 Q15 33 26 33 H60 L78 23 H112 Q121 23 125 31 L130 39 L130 46 Z"/>
      <path d="M92 33 L100 24 H112 L118 33"/>
      <circle cx="36" cy="48" r="7"/>
      <circle cx="120" cy="48" r="7"/>
    </symbol>
    <symbol id="body-liftback" viewBox="0 0 160 64">
      <path d="M8 46 L12 37 Q15 33 26 33 H62 L80 23 H108 Q120 23 128 33 L148 41 L148 46 Z"/>
      <path d="M96 33 L104 24 H114 L122 33"/>
      <circle cx="36" cy="48" r="7"/>
      <circle cx="124" cy="48" r="7"/>
    </symbol>
    <symbol id="body-wagon" viewBox="0 0 160 64">
      <path d="M8 46 L12 37 Q15 33 26 33 H58 L76 23 H124 Q132 23 134 32 L136 46 Z"/>
      <path d="M92 33 L100 24 H120 L128 33"/>
      <circle cx="36" cy="48" r="7"/>
      <circle cx="122" cy="48" r="7"/>
    </symbol>
    <symbol id="body-suv" viewBox="0 0 160 64">
      <path d="M8 44 L12 30 Q16 25 28 25 H64 L82 15 H120 Q131 15 135 25 L147 31 L149 44 Z"/>
      <path d="M92 25 L100 16 H118 L126 25"/>
      <circle cx="38" cy="48" r="9"/>
      <circle cx="122" cy="48" r="9"/>
    </symbol>
    <symbol id="body-coupe" viewBox="0 0 160 64">
      <path d="M8 48 L14 39 Q20 32 32 32 H56 L78 21 H100 Q114 21 122 32 L148 41 L150 48 Z"/>
      <path d="M92 32 L100 22 H112 L120 32"/>
      <circle cx="38" cy="49" r="7"/>
      <circle cx="124" cy="49" r="7"/>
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
          <li><a class="nav__link" href="../compare.html">Сравнение</a></li>
          <li><a class="nav__link" href="../calculator.html">Калькулятор</a></li>
          <li><a class="nav__link" href="../contacts.html">Контакты</a></li>
        </ul>
      </nav>
      <div class="site-header__actions">
        <button class="icon-btn" type="button" aria-label="Поиск по сайту">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>
        </button>
        <a class="btn btn--primary btn--sm" href="../quiz.html">Подобрать авто</a>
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
        <div>
          <a class="logo" href="../index.html">
            <img class="logo__icon" src="../favicon.svg" alt="" width="34" height="34">
            <span class="logo__name">Авто<span>Гид</span></span>
          </a>
          <p class="site-footer__text">Информационный сервис подбора автомобилей. Не продаём машины и не размещаем объявления — только характеристики, сравнения и расчёты.</p>
        </div>
        <div>
          <p class="site-footer__title">Разделы</p>
          <ul class="site-footer__list">
            <li><a href="../index.html">Главная</a></li>
            <li><a href="../catalog.html">Каталог</a></li>
            <li><a href="../reviews.html">Обзоры</a></li>
            <li><a href="../compare.html">Сравнение</a></li>
            <li><a href="../calculator.html">Калькулятор</a></li>
            <li><a href="../quiz.html">Подбор авто</a></li>
            <li><a href="../account.html">Личный кабинет</a></li>
            <li><a href="../contacts.html">Контакты</a></li>
          </ul>
        </div>
        <div>
          <p class="site-footer__title">Контакты</p>
          <ul class="site-footer__list">
            <li><a href="tel:+74951234567">+7 (495) 123-45-67</a></li>
            <li><a href="mailto:hello@autogid.example">hello@autogid.example</a></li>
            <li>Москва, проспект Вернадского, 78</li>
            <li>Пн–Пт, 10:00–19:00</li>
          </ul>
        </div>
        <div>
          <p class="site-footer__title">Связаться</p>
          <p class="site-footer__text">Вопрос по модели или ошибка в характеристиках — напишите редакции.</p>
          <a class="btn btn--light btn--sm site-footer__cta" href="../contacts.html">Написать редакции</a>
        </div>
      </div>
      <div class="site-footer__bottom">
        <p>© 2026 АвтоГид. Все права защищены. Учебный проект.</p>
        <p><a href="../contacts.html#privacy">Политика конфиденциальности</a></p>
      </div>
    </div>
  </footer>`;

const engineRows = (model) => model.engines
  .map((engine) => `                <tr>
                  <td>${engine.name}</td>
                  <td>${engine.power} л.с.</td>
                  <td>${engine.fuel}</td>
                  <td>${engine.consumption.toFixed(1)} л</td>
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
                  <svg class="card__silhouette" viewBox="0 0 160 64" aria-hidden="true"><use href="#body-${item.body}"></use></svg>
                  <span class="card__year">${item.years}</span>
                </div>
                <div class="card__body">
                  <h3 class="card__title"><a href="${item.id}.html">${item.name}</a></h3>
                  <div class="card__meta">
                    <span class="chip">${item.klass}</span>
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
  const firstEngine = model.engines[0];
  const lastEngine = model.engines[model.engines.length - 1];
  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${model.name}: характеристики, моторы, расход и ориентировочные цены на вторичном рынке.">
  <title>${model.name} — АвтоГид</title>
  <link rel="icon" href="../favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../vendor/bootstrap.min.css">
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  ${sprite}

  <a class="skip-link" href="#main">Перейти к содержимому</a>

  ${header}

  <main id="main">
    <section class="page-head">
      <div class="container">
        <ul class="breadcrumbs">
          <li><a href="../index.html">Главная</a></li>
          <li><a href="../catalog.html">Каталог</a></li>
          <li>${model.name}</li>
        </ul>
        <h1 class="page-head__title">${model.name}</h1>
        <p class="page-head__lead">${model.klass}, ${model.bodyName.toLowerCase()}, ${model.drive.toLowerCase()} привод. Выпускался с ${model.years}. Ниже — все моторы и ориентировочные цены.</p>
      </div>
    </section>

    <section class="section section--tight">
      <div class="container">
        <div class="row g-4 align-items-stretch">
          <div class="col-12 col-lg-7">
            <div class="model-cover">
              <svg class="model-cover__silhouette" viewBox="0 0 160 64" aria-hidden="true"><use href="#body-${model.body}"></use></svg>
              <span class="badge">${model.klass}</span>
            </div>
          </div>
          <div class="col-12 col-lg-5">
            <div class="panel h-100">
              <h2 class="panel__title">Коротко о модели</h2>
              <dl class="model-facts">
                <div><dt>Класс</dt><dd>${model.klass}</dd></div>
                <div><dt>Кузов</dt><dd>${model.bodyName}</dd></div>
                <div><dt>Привод</dt><dd>${model.drive}</dd></div>
                <div><dt>Годы выпуска</dt><dd>${model.years}</dd></div>
                <div><dt>Моторов в базе</dt><dd>${model.engines.length}</dd></div>
                <div><dt>Мест</dt><dd>${model.seats}</dd></div>
              </dl>
              <div class="model-price">
                <p class="model-price__label">Ориентировочная цена на вторичке</p>
                <p class="model-price__value">${money(min)} – ${money(max)} ₽</p>
                <p class="model-price__note">По данным auto.ru и Дрома, декабрь 2026. Цена зависит от года, пробега и состояния.</p>
              </div>
              <div class="filters__actions">
                <a class="btn btn--primary" href="../compare.html">Сравнить</a>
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
                <tr><th scope="row">Мощность</th><td>${model.power[0]}–${model.power[1]} л.с.</td></tr>
                <tr><th scope="row">Расход</th><td>${model.consumption[0].toFixed(1)}–${model.consumption[1].toFixed(1)} л на 100 км</td></tr>
                <tr><th scope="row">Первый мотор</th><td>${firstEngine.name}, ${firstEngine.power} л.с., ${firstEngine.fuel.toLowerCase()}</td></tr>
                <tr><th scope="row">Топовый мотор</th><td>${lastEngine.name}, ${lastEngine.power} л.с., ${lastEngine.fuel.toLowerCase()}</td></tr>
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
                </tr>
              </thead>
              <tbody>
${engineRows(model)}
              </tbody>
            </table>
          </div>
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

  <script src="../vendor/bootstrap.bundle.min.js"></script>
</body>
</html>
`;

  fs.writeFileSync(path.join(pagesDir, `${model.id}.html`), html, 'utf8');
}

console.log(`Сгенерировано страниц: ${models.length}`);
