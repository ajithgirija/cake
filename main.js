/* ── Coco Cake AI — main.js ── */
'use strict';

/* ── Scroll-reveal ───────────────────────────────────── */
const revealEls = document.querySelectorAll(
  '.step-card, .about-card, .form-wrapper, .hero-content'
);
revealEls.forEach(el => el.classList.add('reveal'));

const io = new IntersectionObserver(
  entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }),
  { threshold: 0.12 }
);
revealEls.forEach(el => io.observe(el));

/* ── Header shrink on scroll ─────────────────────────── */
const header = document.getElementById('site-header');
window.addEventListener('scroll', () => {
  header.style.background = window.scrollY > 40
    ? 'rgba(22,19,17,0.95)'
    : 'rgba(22,19,17,0.75)';
}, { passive: true });

/* ── Food preference chip toggle ─────────────────────── */
const prefGrid   = document.getElementById('preference-grid');
const selectedPrefs = new Set();

prefGrid.addEventListener('click', e => {
  const chip = e.target.closest('.pref-chip');
  if (!chip) return;
  const val = chip.dataset.value;
  if (selectedPrefs.has(val)) {
    selectedPrefs.delete(val);
    chip.classList.remove('active');
  } else {
    selectedPrefs.add(val);
    chip.classList.add('active');
  }
  document.getElementById('group-food').classList.remove('invalid');
});

/* ── Form validation & submission ────────────────────── */
const form        = document.getElementById('profile-form');
const successBox  = document.getElementById('success-state');
const summaryBox  = document.getElementById('success-summary');
const btnReset    = document.getElementById('btn-reset');

function validate(id, condition) {
  const group = document.getElementById('group-' + id);
  if (condition) {
    group.classList.remove('invalid');
    return true;
  }
  group.classList.add('invalid');
  return false;
}

form.addEventListener('submit', e => {
  e.preventDefault();

  const name   = document.getElementById('input-name').value.trim();
  const age    = parseInt(document.getElementById('input-age').value, 10);
  const weight = parseFloat(document.getElementById('input-weight').value);

  const okName   = validate('name',   name.length >= 2);
  const okAge    = validate('age',    !isNaN(age)    && age    >= 1  && age    <= 120);
  const okWeight = validate('weight', !isNaN(weight) && weight >= 1  && weight <= 500);
  const okFood   = validate('food',   selectedPrefs.size > 0);

  if (!okName || !okAge || !okWeight || !okFood) return;

  /* Build summary */
  const prefs = [...selectedPrefs].join(', ');
  summaryBox.innerHTML = [
    { k: 'Name',            v: name },
    { k: 'Age',             v: age + ' years' },
    { k: 'Weight',          v: weight + ' kg' },
    { k: 'Food Preference', v: prefs }
  ].map(r =>
    `<div class="summary-row">
       <span class="summary-key">${r.k}</span>
       <span class="summary-val">${r.v}</span>
     </div>`
  ).join('');

  /* Animate transition */
  form.style.transition = 'opacity 0.4s, transform 0.4s';
  form.style.opacity    = '0';
  form.style.transform  = 'scale(0.97)';

  setTimeout(() => {
    form.hidden      = true;
    successBox.hidden = false;
    successBox.style.opacity   = '0';
    successBox.style.transform = 'scale(0.97)';
    successBox.style.transition = 'opacity 0.5s, transform 0.5s';
    requestAnimationFrame(() => {
      successBox.style.opacity   = '1';
      successBox.style.transform = 'scale(1)';
    });
    successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 400);
});

/* ── Reset button ────────────────────────────────────── */
btnReset.addEventListener('click', () => {
  form.reset();
  selectedPrefs.clear();
  document.querySelectorAll('.pref-chip').forEach(c => c.classList.remove('active'));
  ['name','age','weight','food'].forEach(id => document.getElementById('group-' + id).classList.remove('invalid'));

  successBox.style.opacity   = '0';
  successBox.style.transform = 'scale(0.97)';
  setTimeout(() => {
    successBox.hidden = true;
    form.style.opacity   = '1';
    form.style.transform = 'scale(1)';
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 350);
});
