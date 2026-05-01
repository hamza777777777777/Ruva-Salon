/* ── booking.js: 5-step booking flow ── */
'use strict';

const modal     = document.getElementById('bookingModal');
const backdrop  = document.getElementById('bookingBackdrop');
const closeBtn  = document.getElementById('bookingClose');
const prevBtnB  = document.getElementById('bookingPrev');
const nextBtnB  = document.getElementById('bookingNext');
const stepDots  = document.querySelectorAll('.booking-step-dot');
const panels    = document.querySelectorAll('.booking-step-panel');
const stepLabel = document.getElementById('currentStepLabel');
const progressBar = document.getElementById('bookingProgress');

let currentStep = 1;
const TOTAL_STEPS = 5;

const booking = {
  service: null,
  stylist: null,
  date: null,
  time: null,
  name: '', email: '', phone: '', notes: ''
};

// ── Open / Close ──
function openBooking(servicePreset) {
  currentStep = 1;
  if (servicePreset) booking.service = servicePreset;
  updateStep();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeBooking() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => {
    currentStep = 1;
    updateStep();
  }, 400);
}

document.querySelectorAll('[data-booking]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    openBooking(el.dataset.booking || null);
  });
});

closeBtn   && closeBtn.addEventListener('click', closeBooking);
backdrop   && backdrop.addEventListener('click', closeBooking);

// ── Navigation ──
nextBtnB && nextBtnB.addEventListener('click', () => {
  if (!validateStep(currentStep)) return;
  if (currentStep < TOTAL_STEPS) {
    currentStep++;
    updateStep();
    if (currentStep === 5) populateConfirmation();
  }
});

prevBtnB && prevBtnB.addEventListener('click', () => {
  if (currentStep > 1) { currentStep--; updateStep(); }
});

function updateStep() {
  // panels
  panels.forEach((p, i) => {
    p.classList.toggle('active', i + 1 === currentStep);
  });
  // dots
  stepDots.forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i + 1 < currentStep) dot.classList.add('done');
    if (i + 1 === currentStep) dot.classList.add('active');
  });
  // buttons
  if (prevBtnB) prevBtnB.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
  if (nextBtnB) {
    if (currentStep === TOTAL_STEPS) {
      nextBtnB.textContent = 'Done';
      nextBtnB.onclick = closeBooking;
    } else {
      nextBtnB.textContent = currentStep === 4 ? 'Confirm Booking' : 'Continue';
      nextBtnB.onclick = null;
    }
  }
  // progress
  if (progressBar) progressBar.style.width = ((currentStep - 1) / (TOTAL_STEPS - 1) * 100) + '%';
  // step label
  const labels = ['Select Service','Choose Stylist','Pick Date & Time','Your Details','Confirmation'];
  if (stepLabel) stepLabel.textContent = `Step ${currentStep} of ${TOTAL_STEPS} — ${labels[currentStep - 1]}`;

  // build step-specific content
  if (currentStep === 3) buildCalendar();
}

// ── Validation ──
function validateStep(step) {
  if (step === 1 && !booking.service) {
    flashError('Please select a service to continue.'); return false;
  }
  if (step === 2 && !booking.stylist) {
    flashError('Please choose a stylist to continue.'); return false;
  }
  if (step === 3 && (!booking.date || !booking.time)) {
    flashError('Please select a date and time slot.'); return false;
  }
  if (step === 4) {
    const name = document.getElementById('bName')?.value.trim();
    const phone = document.getElementById('bPhone')?.value.trim();
    if (!name || !phone) { flashError('Please fill in your name and phone number.'); return false; }
    booking.name  = name;
    booking.email = document.getElementById('bEmail')?.value.trim();
    booking.phone = phone;
    booking.notes = document.getElementById('bNotes')?.value.trim();
  }
  return true;
}

function flashError(msg) {
  let el = document.getElementById('bookingError');
  if (!el) {
    el = document.createElement('div');
    el.id = 'bookingError';
    el.style.cssText = 'background:#fef2f2;color:#b91c1c;padding:10px 16px;border-radius:4px;font-size:.85rem;margin-bottom:16px;border:1px solid #fecaca;';
    const body = document.querySelector('.booking-body');
    if (body) body.prepend(el);
  }
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => { el.style.display = 'none'; }, 3000);
}

// ── Step 1: Service selection ──
document.querySelectorAll('.service-option').forEach(opt => {
  opt.addEventListener('click', () => {
    document.querySelectorAll('.service-option').forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    booking.service = opt.dataset.service;
  });
});

// ── Step 2: Stylist selection ──
document.querySelectorAll('.booking-stylist-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.booking-stylist-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    booking.stylist = card.dataset.stylist;
  });
});

// ── Step 3: Calendar ──
function buildCalendar() {
  const grid = document.getElementById('calGrid');
  if (!grid || grid.dataset.built) return;
  grid.dataset.built = 'true';

  const today = new Date();
  const year  = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = document.getElementById('calMonthLabel');
  if (monthLabel) {
    monthLabel.textContent = today.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }

  // blank cells
  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement('div');
    blank.className = 'cal-day disabled';
    grid.appendChild(blank);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const day = document.createElement('div');
    day.className = 'cal-day';
    day.textContent = d;
    const isPast = d < today.getDate();
    const isSunday = new Date(year, month, d).getDay() === 0;
    if (isPast || isSunday) { day.classList.add('disabled'); }
    else {
      if (d === today.getDate()) day.classList.add('today');
      day.addEventListener('click', () => {
        grid.querySelectorAll('.cal-day').forEach(x => x.classList.remove('selected'));
        day.classList.add('selected');
        booking.date = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      });
    }
    grid.appendChild(day);
  }
}

// Time slots
document.querySelectorAll('.time-slot:not(.unavailable)').forEach(slot => {
  slot.addEventListener('click', () => {
    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
    slot.classList.add('selected');
    booking.time = slot.textContent.trim();
  });
});

// ── Step 5: Confirmation ──
function populateConfirmation() {
  const fields = {
    'confService': booking.service || '—',
    'confStylist': booking.stylist || '—',
    'confDate':    booking.date ? new Date(booking.date + 'T00:00').toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'}) : '—',
    'confTime':    booking.time || '—',
    'confName':    booking.name || '—',
  };
  Object.entries(fields).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
  // reference number
  const ref = document.getElementById('bookingRef');
  if (ref) ref.textContent = 'RL-' + Math.random().toString(36).substr(2,6).toUpperCase();
}
