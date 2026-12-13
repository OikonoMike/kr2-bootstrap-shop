const quiz = document.querySelector('[data-quiz]');

if (quiz) {
  const questions = [...quiz.querySelectorAll('[data-question]')];
  const stepLabel = quiz.querySelector('[data-quiz-step]');
  const barFill = quiz.querySelector('[data-quiz-bar]');
  const nextButton = quiz.querySelector('[data-quiz-next]');
  const restartButton = quiz.querySelector('[data-quiz-restart]');
  const errorBox = quiz.querySelector('[data-quiz-error]');
  const resultBox = quiz.querySelector('[data-quiz-result]');
  const questionsBox = quiz.querySelector('[data-quiz-questions]');
  const total = questions.length;

  const answers = {};
  let step = 0;
  let finished = false;

  const maxScore = 13;

  function showStep(index) {
    questions.forEach((question, i) => {
      question.hidden = i !== index;
    });
    const number = Math.min(index + 1, total);
    stepLabel.textContent = `Вопрос ${number} из ${total}`;
    barFill.style.width = `${Math.round(((index + 1) / total) * 100)}%`;
    nextButton.textContent = index === total - 1 ? 'Показать результат' : 'Ответить';
    errorBox.hidden = true;
  }

  function clearError() {
    errorBox.hidden = true;
  }

  function collectAnswer(question) {
    const boxes = [...question.querySelectorAll('input[type="checkbox"]:checked')];
    if (boxes.length) {
      return boxes.map((box) => box.value);
    }
    const checked = question.querySelector('input[type="radio"]:checked');
    return checked ? checked.value : null;
  }

  function latestYear(model) {
    if (model.years.includes('н. в.')) return 2026;
    const years = model.years.match(/\d{4}/g);
    return years ? Number(years[years.length - 1]) : 2026;
  }

  function scoreModel(model, user) {
    let score = 0;

    if (model.usage.includes(user.road)) {
      score += 2;
    } else if (model.usage.includes('mixed')) {
      score += 1;
    }

    if (user.passengers === 'five') {
      score += model.seats >= 7 ? 2 : 0;
    } else if (user.passengers === 'three') {
      score += model.seats >= 5 ? 2 : 1;
    } else {
      score += model.seats <= 5 ? 2 : 1;
    }

    if (user.priority === 'economy') {
      score += model.consumption[0] <= 6 ? 2 : model.consumption[0] <= 8 ? 1 : 0;
    } else if (user.priority === 'power') {
      score += model.power[1] >= 250 ? 2 : model.power[1] >= 150 ? 1 : 0;
    } else {
      score += model.reliability >= 5 ? 2 : model.reliability === 4 ? 1 : 0;
    }

    if (user.budget === 'low') {
      score += model.service === 'low' ? 2 : 0;
    } else if (user.budget === 'middle') {
      score += model.service === 'low' ? 2 : model.service === 'middle' ? 1 : 0;
    } else {
      score += model.service === 'high' ? 1 : 2;
    }

    if (Array.isArray(user.body) && user.body.includes(model.bodyName)) {
      score += 2;
    }

    const age = 2026 - latestYear(model);
    if (user.age === 'new') {
      score += age <= 5 ? 2 : age <= 10 ? 1 : 0;
    } else if (user.age === 'mid') {
      score += age >= 5 && age <= 10 ? 2 : age <= 15 ? 1 : 0;
    } else {
      score += 2;
    }

    if (user.experience === 'junior') {
      score += model.power[1] <= 150 ? 1 : 0;
    } else if (user.experience === 'senior') {
      score += model.power[1] >= 150 ? 1 : 0;
    } else {
      score += 1;
    }

    return score;
  }

  function pickEngine(model, user) {
    const engines = model.engines.slice();
    let engine;

    if (user.priority === 'power') {
      engine = engines.sort((a, b) => b.power - a.power)[0];
    } else if (user.priority === 'reliability') {
      engine = engines.sort((a, b) => a.power - b.power)[0];
    } else {
      engine = engines.sort((a, b) => a.consumption - b.consumption)[0];
    }

    if (user.experience === 'junior' && engine.power > 150) {
      engine = engines.sort((a, b) => a.power - b.power)[0];
    }

    if (user.budget === 'low' && engine.consumption > 8) {
      const economy = engines
        .filter((item) => item.consumption <= 8)
        .sort((a, b) => a.consumption - b.consumption)[0];
      if (economy) {
        engine = economy;
      }
    }

    return engine;
  }

  function modelCard(model, rank, percent, engine) {
    const labels = ['Лучший вариант', 'Второй вариант', 'Третий вариант'];

    return `
      <article class="card">
        <div class="card__media" style="--media-a:#1d2b4a;--media-b:#3f6699">
          <img class="card__media-img" src="images/models/${model.id}.jpg" alt="${model.name}" width="900" height="506">
          <span class="badge badge--rank">${rank + 1} место · ${labels[rank]}</span>
          <span class="card__year">${model.years}</span>
        </div>
        <div class="card__body">
          <p class="result-card__match">Совпадение ${percent}%</p>
          <h3 class="card__title">${model.name}</h3>
          <div class="card__meta">
            <span class="chip">${model.bodyName}</span>
            <span class="chip">${model.drive}</span>
          </div>
          <dl class="card__specs">
            <div><dt class="card__spec-label">Мотор</dt><dd class="card__spec-value">${engine.name}</dd></div>
            <div><dt class="card__spec-label">Мощность</dt><dd class="card__spec-value">${engine.power} л.с.</dd></div>
            <div><dt class="card__spec-label">Топливо</dt><dd class="card__spec-value">${engine.fuel}</dd></div>
            <div><dt class="card__spec-label">Расход</dt><dd class="card__spec-value">${engine.consumption.toFixed(1)} л</dd></div>
          </dl>
        </div>
        <div class="card__actions">
          <button class="btn btn--ghost btn--sm" type="button" data-compare="${model.id}">Сравнить</button>
          <button class="btn btn--ghost btn--sm" type="button">В избранное</button>
        </div>
      </article>`;
  }

  function renderResults(user) {
    const scored = MODELS.map((model) => ({
      model,
      score: scoreModel(model, user),
      percent: Math.round((scoreModel(model, user) / maxScore) * 100)
    })).sort((a, b) => b.score - a.score || a.model.consumption[0] - b.model.consumption[0]);

    const top = scored.slice(0, 3);
    const best = top[0].percent;
    const verdict = quiz.querySelector('[data-quiz-verdict]');

    verdict.textContent = best >= 70
      ? 'Вот три модели, которые лучше всего подходят под ваши ответы — от самой подходящей к менее подходящей.'
      : 'Пока что в нашем каталоге нет автомобилей, которые подходят на 100%. Но мы можем предложить следующие варианты — они ближе всего к вашим задачам.';

    resultBox.querySelector('[data-quiz-cards]').innerHTML = top
      .map((item, index) => modelCard(item.model, index, item.percent, pickEngine(item.model, user)))
      .join('');

    questionsBox.hidden = true;
    resultBox.hidden = false;
    restartButton.hidden = false;
    nextButton.hidden = true;
    stepLabel.textContent = 'Подбор завершён';
    barFill.style.width = '100%';
    finished = true;
    resultBox.setAttribute('tabindex', '-1');
    resultBox.focus();
  }

  nextButton.addEventListener('click', () => {
    const question = questions[step];
    const answer = collectAnswer(question);

    if (!answer) {
      errorBox.textContent = 'Выберите один вариант, чтобы продолжить.';
      errorBox.hidden = false;
      question.querySelector('input[type="radio"]').focus();
      return;
    }

    answers[question.dataset.question] = answer;
    clearError();

    if (step === total - 1) {
      renderResults(answers);
      return;
    }

    step += 1;
    showStep(step);
    questions[step].querySelector('input[type="radio"]').focus();
  });

  quiz.addEventListener('change', (event) => {
    if (event.target.matches('input[type="radio"]')) {
      clearError();
    }
  });

  restartButton.addEventListener('click', () => {
    Object.keys(answers).forEach((key) => delete answers[key]);
    step = 0;
    finished = false;
    quiz.querySelectorAll('input[type="radio"]').forEach((input) => { input.checked = false; });
    resultBox.hidden = true;
    questionsBox.hidden = false;
    restartButton.hidden = true;
    nextButton.hidden = false;
    showStep(0);
    questions[0].querySelector('input[type="radio"]').focus();
  });

  showStep(0);
}
