const state = {
  date: null,
  time: 'morning',
  foods: ['Coffee & Dessert'],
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

/* --- Time slots --- */
document.getElementById('time-options').addEventListener('click', (e) => {
  const card = e.target.closest('.time-card');
  if (!card) return;
  document.querySelectorAll('.time-card').forEach((c) => c.classList.remove('selected'));
  card.classList.add('selected');
  state.time = card.dataset.time;
});

/* --- Food multi-select --- */
document.getElementById('food-grid').addEventListener('click', (e) => {
  const card = e.target.closest('.food-card');
  if (!card) return;
  const food = card.dataset.food;
  card.classList.toggle('selected');
  if (card.classList.contains('selected')) {
    if (!state.foods.includes(food)) state.foods.push(food);
  } else {
    state.foods = state.foods.filter((f) => f !== food);
  }
});

/* --- Navigation --- */
document.querySelectorAll('.btn-next').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!state.date) {
      alert('Pick a date first! 📅');
      return;
    }
    showStep(btn.dataset.next);
  });
});

/* --- Notifications --- */
function buildPlanText() {
  const foods = state.foods.length ? state.foods.join(', ') : 'Surprise me!';
  return [
    `It's a date! 💌`,
    ``,
    `📅 ${formatDate(state.date)}`,
    `⏰ ${TIME_LABELS[state.time]}`,
    `🍽️ ${foods}`,
  ].join('\n');
}

function renderConfirmation(notifyResult) {
  const foods = state.foods.length ? state.foods.join(', ') : 'Surprise me!';
  const foodEmoji = document.querySelector('.food-card.selected')?.dataset.emoji || '🍽️';

  document.getElementById('plan-list').innerHTML = `
    <li><span class="icon">📅</span> ${formatDate(state.date)}</li>
    <li><span class="icon">⏰</span> ${TIME_LABELS[state.time]}</li>
    <li><span class="icon">🍽️</span> ${foods} ${foodEmoji}</li>
  `;

  const status = document.getElementById('notify-status');
  if (notifyResult) {
    status.classList.remove('hidden', 'success', 'error');
    if (notifyResult.ok) {
      status.classList.add('success');
      status.textContent = notifyResult.message || 'Reminders sent! Check your inbox 📬';
    } else {
      status.classList.add('error');
      status.textContent = notifyResult.message || 'Could not send reminders. Plan saved anyway!';
    }
  } else {
    status.classList.add('hidden');
  }

  showStep('step-confirm');
}

async function submitNotifications(formData) {
  const payload = {
    date: state.date.toISOString(),
    time: state.time,
    foods: state.foods,
    email: formData.get('email') || '',
    phone: formData.get('phone') || '',
    partner_email: formData.get('partner_email') || '',
    partner_phone: formData.get('partner_phone') || '',
    plan_text: buildPlanText(),
  };

  const hasContact = payload.email || payload.phone || payload.partner_email || payload.partner_phone;
  if (!hasContact) {
    renderConfirmation(null);
    return;
  }

  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    renderConfirmation(data);
  } catch {
    renderConfirmation({ ok: false, message: 'Server offline — open with python server.py to enable reminders.' });
  }
}

document.getElementById('notify-form').addEventListener('submit', (e) => {
  e.preventDefault();
  submitNotifications(new FormData(e.target));
});

document.getElementById('skip-notify').addEventListener('click', () => renderConfirmation(null));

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
