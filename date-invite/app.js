const DEFAULT_LOCATION = "It's okay, I will plan it for you";

const state = {
  date: null,
  time: 'morning',
  exactTime: '09:00',
  foods: [],
  locations: {},
  planForMe: false,
};

const TIME_LABELS = {
  morning: 'in the morning',
  afternoon: 'in the afternoon',
  evening: 'in the evening',
  latenight: 'late at night',
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();

function showStep(id) {
  document.querySelectorAll('.step').forEach((s) => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

function formatDate(d) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return `${days[d.getDay()]}, ${MONTHS[d.getMonth()]} ${ordinal(d.getDate())}`;
}

function formatExactTime(time24) {
  const [h, m] = time24.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
}

function getFoodEmoji(food) {
  const card = document.querySelector(`.food-card[data-food="${CSS.escape(food)}"]`);
  return card?.dataset.emoji || '🍽️';
}

function getLocation(food) {
  const val = (state.locations[food] || '').trim();
  return val || DEFAULT_LOCATION;
}

/* --- Runaway No button --- */
const btnNo = document.getElementById('btn-no');
const askButtons = document.querySelector('.ask-buttons');

function moveNoButton(mouseX, mouseY) {
  const rect = askButtons.getBoundingClientRect();
  const btnW = btnNo.offsetWidth;
  const btnH = btnNo.offsetHeight;
  const pad = 8;
  const maxX = rect.width - btnW - pad * 2;
  const maxY = rect.height - btnH - pad * 2;

  let x, y;
  if (mouseX != null && mouseY != null) {
    const relX = mouseX - rect.left;
    const relY = mouseY - rect.top;
    const awayX = relX < rect.width / 2 ? maxX : 0;
    const awayY = relY < rect.height / 2 ? maxY : 0;
    x = pad + awayX + Math.random() * Math.max(40, maxX * 0.35);
    y = pad + awayY + Math.random() * Math.max(40, maxY * 0.35);
  } else {
    x = pad + Math.random() * Math.max(0, maxX);
    y = pad + Math.random() * Math.max(0, maxY);
  }

  btnNo.style.left = `${x}px`;
  btnNo.style.top = `${y}px`;
  btnNo.style.transform = 'none';
}

askButtons.addEventListener('mousemove', (e) => {
  const btnRect = btnNo.getBoundingClientRect();
  const cx = btnRect.left + btnRect.width / 2;
  const cy = btnRect.top + btnRect.height / 2;
  const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
  if (dist < 110) moveNoButton(e.clientX, e.clientY);
});

btnNo.addEventListener('mouseenter', (e) => moveNoButton(e.clientX, e.clientY));
btnNo.addEventListener('click', (e) => {
  e.preventDefault();
  moveNoButton(e.clientX, e.clientY);
});

document.getElementById('btn-yes').addEventListener('click', () => {
  if (!state.date) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    state.date = tomorrow;
  }
  renderCalendar();
  showStep('step-datetime');
});

/* --- Calendar --- */
function renderCalendar() {
  const grid = document.getElementById('cal-grid');
  const label = document.getElementById('cal-month-label');
  label.textContent = `${MONTHS[calMonth]} ${calYear}`;
  grid.innerHTML = '';

  const first = new Date(calYear, calMonth, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < startDay; i++) {
    const empty = document.createElement('span');
    empty.className = 'cal-day other-month';
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cal-day';
    btn.textContent = d;

    const dateObj = new Date(calYear, calMonth, d);
    if (dateObj < today) {
      btn.disabled = true;
    } else {
      btn.addEventListener('click', () => {
        state.date = dateObj;
        grid.querySelectorAll('.cal-day').forEach((el) => el.classList.remove('selected'));
        btn.classList.add('selected');
      });
    }

    if (state.date &&
        state.date.getDate() === d &&
        state.date.getMonth() === calMonth &&
        state.date.getFullYear() === calYear) {
      btn.classList.add('selected');
    }

    grid.appendChild(btn);
  }
}

document.getElementById('cal-prev').addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
});

document.getElementById('cal-next').addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
});

/* --- Time slots & exact time --- */
document.getElementById('time-options').addEventListener('click', (e) => {
  const card = e.target.closest('.time-card');
  if (!card) return;
  document.querySelectorAll('.time-card').forEach((c) => c.classList.remove('selected'));
  card.classList.add('selected');
  state.time = card.dataset.time;

  const defaults = { morning: '09:00', afternoon: '13:00', evening: '18:30', latenight: '21:00' };
  const timeInput = document.getElementById('exact-time');
  timeInput.value = defaults[state.time];
  state.exactTime = timeInput.value;
});

document.getElementById('exact-time').addEventListener('change', (e) => {
  state.exactTime = e.target.value;
});

/* --- Food multi-select + location fields --- */
function renderLocationFields() {
  const container = document.getElementById('location-fields');
  const panel = document.getElementById('locations-panel');
  container.innerHTML = '';

  if (!state.foods.length) {
    panel.classList.remove('visible');
    return;
  }

  panel.classList.add('visible');

  state.foods.forEach((food) => {
    const emoji = getFoodEmoji(food);
    const row = document.createElement('label');
    row.className = 'location-row';
    row.innerHTML = `
      <span class="location-label">${emoji} ${food}</span>
      <input type="text" placeholder="e.g. Highlands Coffee, District 1" data-food="${food}" value="${state.locations[food] || ''}">
    `;
    row.querySelector('input').addEventListener('input', (e) => {
      state.locations[food] = e.target.value;
    });
    container.appendChild(row);
  });
}

document.getElementById('food-grid').addEventListener('click', (e) => {
  const card = e.target.closest('.food-card');
  if (!card) return;

  state.planForMe = false;
  document.getElementById('btn-plan-for-me').classList.remove('selected');

  const food = card.dataset.food;
  card.classList.toggle('selected');
  if (card.classList.contains('selected')) {
    if (!state.foods.includes(food)) state.foods.push(food);
  } else {
    state.foods = state.foods.filter((f) => f !== food);
    delete state.locations[food];
  }
  renderLocationFields();
});

document.getElementById('btn-plan-for-me').addEventListener('click', () => {
  state.planForMe = true;
  state.foods = [];
  state.locations = {};
  document.querySelectorAll('.food-card').forEach((c) => c.classList.remove('selected'));
  document.getElementById('btn-plan-for-me').classList.add('selected');
  renderLocationFields();
});

renderLocationFields();

/* --- Navigation --- */
document.querySelectorAll('.btn-next').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.next === 'step-confirm') {
      if (!state.planForMe && !state.foods.length) {
        alert('Pick something yummy — or tap the blue button below! 🍽️');
        return;
      }
      state.exactTime = document.getElementById('exact-time').value;
      renderConfirmation();
      return;
    }
    if (!state.date) {
      alert('Pick a date first! 📅');
      return;
    }
    state.exactTime = document.getElementById('exact-time').value;
    showStep(btn.dataset.next);
  });
});

/* --- Plan text & confirmation --- */
function buildPlanText() {
  const lines = [
    `It's a date! 💌`,
    ``,
    `📅 ${formatDate(state.date)}`,
    `⏰ ${TIME_LABELS[state.time]} at ${formatExactTime(state.exactTime)}`,
  ];

  if (state.planForMe) {
    lines.push(`💙 ${DEFAULT_LOCATION}`);
    return lines.join('\n');
  }

  state.foods.forEach((food) => {
    const emoji = getFoodEmoji(food);
    lines.push(`🍽️ ${food} ${emoji}`);
    lines.push(`📍 ${getLocation(food)}`);
  });

  return lines.join('\n');
}

function buildPlanListHtml() {
  const items = [
    `<li><span class="icon">📅</span> ${formatDate(state.date)}</li>`,
    `<li><span class="icon">⏰</span> ${TIME_LABELS[state.time]} at <strong>${formatExactTime(state.exactTime)}</strong></li>`,
  ];

  if (state.planForMe) {
    items.push(`<li class="plan-loc plan-default-loc"><span class="icon">💙</span> ${DEFAULT_LOCATION}</li>`);
    return items.join('');
  }

  state.foods.forEach((food) => {
    const emoji = getFoodEmoji(food);
    const loc = getLocation(food);
    const locClass = loc === DEFAULT_LOCATION ? 'plan-default-loc' : '';
    items.push(`<li><span class="icon">🍽️</span> ${food} ${emoji}</li>`);
    items.push(`<li class="plan-loc ${locClass}"><span class="icon">📍</span> ${loc}</li>`);
  });

  return items.join('');
}

function renderConfirmation() {
  document.getElementById('plan-list').innerHTML = buildPlanListHtml();
  showStep('step-confirm');
  launchCelebration();
}

/* --- Confetti celebration --- */
let confettiAnim = null;

function launchCelebration() {
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  if (confettiAnim) cancelAnimationFrame(confettiAnim);

  const colors = ['#e91e8c', '#ff6b9d', '#ffd700', '#ff85c0', '#c2186e', '#fff'];
  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 8,
    h: 4 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 360,
    spin: (Math.random() - 0.5) * 12,
    vy: 2 + Math.random() * 4,
    vx: (Math.random() - 0.5) * 3,
    shape: Math.random() > 0.5 ? 'rect' : 'heart',
  }));

  let frame = 0;
  const maxFrames = 220;

  function drawHeart(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.3);
    ctx.bezierCurveTo(0, 0, -size, 0, -size, size * 0.3);
    ctx.bezierCurveTo(-size, size * 0.7, 0, size, 0, size * 1.2);
    ctx.bezierCurveTo(0, size, size, size * 0.7, size, size * 0.3);
    ctx.bezierCurveTo(size, 0, 0, 0, 0, size * 0.3);
    ctx.fill();
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      p.vy += 0.05;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      if (p.shape === 'heart') {
        ctx.restore();
        drawHeart(p.x, p.y, p.w, p.color);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    });

    frame++;
    if (frame < maxFrames) {
      confettiAnim = requestAnimationFrame(tick);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  tick();
}

window.addEventListener('resize', () => {
  const canvas = document.getElementById('confetti-canvas');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

document.getElementById('btn-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(buildPlanText());
    const btn = document.getElementById('btn-copy');
    const orig = btn.textContent;
    btn.textContent = '✅ Copied!';
    setTimeout(() => { btn.textContent = orig; }, 2000);
  } catch {
    alert(buildPlanText());
  }
});
