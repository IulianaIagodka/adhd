const QUESTIONS = [
  "Як часто у вас виникають труднощі із завершенням фінальних деталей проєкту, коли основна робота вже позаду?",
  "Як часто вам буває складно упорядкувати речі при виконанні завдання, яке потребує організованості?",
  "Як часто у вас виникають проблеми із запам'ятовуванням призначених зустрічей або зобов'язань?",
  "Коли у вас є завдання, яке вимагає багато роздумів, як часто ви уникаєте або відкладаєте початок роботи?",
  "Як часто ви крутитеся або здійснюєте зайві рухи руками та ногами, коли вам потрібно сидіти довгий час?",
  "Як часто ви відчуваєте себе надмірно активним і змушеним щось робити, ніби у вас працює заведений мотор?",
  "Як часто ви робите помилки через неуважність, коли виконуєте нудну чи складну роботу?",
  "Як часто вам важко утримувати увагу під час нудної одноманітної роботи?",
  "Як часто вам складно сконцентруватися на тому, що кажуть вам люди, навіть якщо вони розмовляють безпосередньо з вами?",
  "Як часто ви втрачаєте або насилу знаходите речі вдома або на роботі?",
  "Як часто ви відволікаєтесь на події чи шум навколо вас?",
  "Як часто ви залишаєте своє місце під час зустрічей або в інших ситуаціях, коли очікується, що ви залишитесь сидіти на своєму місці?",
  "Як часто ви відчуваєте занепокоєння чи метушливість?",
  "Як часто вам важко розслабитися та відпочити, коли у вас є вільний час?",
  "Як часто ви помічаєте, що занадто багато говорите, коли перебуваєте в суспільстві?",
  "Як часто під час розмови ви закінчуєте речення людей, з якими розмовляєте, перш ніж вони встигають їх закінчити?",
  "Як часто вам важко дочекатися своєї черги?",
  "Як часто ви перериваєте інших, коли вони зайняті?",
];

const OPTIONS = [
  { label: "Ніколи", score: 0 },
  { label: "Рідко", score: 1 },
  { label: "Іноді", score: 2 },
  { label: "Часто", score: 3 },
  { label: "Завжди", score: 4 },
];

const MAX_SCORE = QUESTIONS.length * 4;

const LEVELS = [
  {
    max: 17,
    level: "low",
    title: "Малий ризик",
    description:
      "Симптоми виражені слабко або відсутні. Якщо окремі труднощі все ж турбують — варто просто спостерігати за станом.",
  },
  {
    max: 35,
    level: "mid",
    title: "Помірний ризик",
    description:
      "Труднощі можуть бути присутні. Варто спостерігати за станом і за потреби проконсультуватися зі спеціалістом.",
  },
  {
    max: Infinity,
    level: "high",
    title: "Високий ризик",
    description:
      "Високий ризик наявності РДУГ (або високі показники за окремими симптомами). Рекомендуємо звернутися до кваліфікованого спеціаліста для професійної оцінки.",
  },
];

const screens = {
  intro: document.getElementById("screen-intro"),
  quiz: document.getElementById("screen-quiz"),
  result: document.getElementById("screen-result"),
};

const els = {
  question: document.getElementById("question-text"),
  answers: document.getElementById("answers"),
  progressFill: document.getElementById("progress-fill"),
  progressLabel: document.getElementById("progress-label"),
  progressBar: document.getElementById("progress-bar"),
  btnBack: document.getElementById("btn-back"),
  scoreValue: document.getElementById("score-value"),
  resultTitle: document.getElementById("result-title"),
  resultDesc: document.getElementById("result-desc"),
  scaleMarker: document.getElementById("scale-marker"),
};

let current = 0;
let locked = false;
const answers = Array(QUESTIONS.length).fill(null);

function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    const active = key === name;
    el.hidden = !active;
    el.classList.toggle("screen--active", active);
    if (active) {
      el.style.animation = "none";
      // force reflow to replay entrance
      void el.offsetWidth;
      el.style.animation = "";
    }
  });
}

function renderQuestion() {
  locked = false;
  const total = QUESTIONS.length;
  const pct = (current / total) * 100;

  els.question.textContent = QUESTIONS[current];
  els.progressLabel.textContent = `${current + 1} / ${total}`;
  els.progressFill.style.width = `${pct}%`;
  els.progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
  els.btnBack.disabled = current === 0;

  els.answers.innerHTML = "";
  OPTIONS.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "answer";
    if (answers[current] === i) btn.classList.add("answer--selected");
    btn.textContent = opt.label;
    btn.addEventListener("click", () => selectAnswer(i));
    els.answers.appendChild(btn);
  });
}

function selectAnswer(optionIndex) {
  if (locked) return;
  locked = true;

  answers[current] = optionIndex;

  const buttons = els.answers.querySelectorAll(".answer");
  buttons.forEach((btn, i) => {
    btn.classList.toggle("answer--selected", i === optionIndex);
    btn.disabled = true;
  });

  window.setTimeout(() => {
    if (current < QUESTIONS.length - 1) {
      current += 1;
      renderQuestion();
    } else {
      finish();
    }
  }, 220);
}

function totalScore() {
  return answers.reduce((sum, idx) => {
    if (idx === null) return sum;
    return sum + OPTIONS[idx].score;
  }, 0);
}

function interpret(score) {
  return LEVELS.find((level) => score <= level.max);
}

function finish() {
  const score = totalScore();
  const result = interpret(score);

  els.scoreValue.textContent = String(score);
  els.resultTitle.textContent = result.title;
  els.resultTitle.dataset.level = result.level;
  els.resultDesc.textContent = result.description;

  // Marker position on 0–72 scale (segments: 0–17, 18–35, 36–72)
  const clamped = Math.min(score, MAX_SCORE);
  const leftPct = (clamped / MAX_SCORE) * 100;
  els.scaleMarker.style.left = `${leftPct}%`;

  // Complete progress bar
  els.progressFill.style.width = "100%";

  showScreen("result");
}

function start() {
  current = 0;
  locked = false;
  answers.fill(null);
  showScreen("quiz");
  renderQuestion();
}

function restart() {
  current = 0;
  locked = false;
  answers.fill(null);
  showScreen("intro");
}

document.getElementById("btn-start").addEventListener("click", start);
document.getElementById("btn-restart").addEventListener("click", restart);
els.btnBack.addEventListener("click", () => {
  if (current > 0) {
    current -= 1;
    renderQuestion();
  }
});
