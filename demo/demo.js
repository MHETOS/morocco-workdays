'use strict';
/* Demo wiring only — all logic lives in ../src/morocco-workdays.js */
const mw = window.MoroccoWorkdays;
const $ = (id) => document.getElementById(id);
const today = new Date();
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

$('start').value = iso(today);
$('from').value = iso(today);
$('to').value = iso(new Date(today.getFullYear(), today.getMonth() + 1, today.getDate()));

$('calc-deadline').addEventListener('click', () => {
  const days = Number($('days').value);
  if (!$('start').value || !Number.isInteger(days) || days < 0) {
    $('deadline-out').textContent = 'Pick a start date and a non-negative number of days.';
    return;
  }
  const info = mw.deadlineInfo($('start').value, days);
  $('deadline-out').textContent =
    `${days} working day(s) after ${info.start} → deadline ${info.deadline}`;
  $('skipped').innerHTML = info.skipped
    .map((s) => `<li>${s.date} — ${s.reason}${s.estimated ? ' (estimated date)' : ''}</li>`)
    .join('');
});

$('calc-count').addEventListener('click', () => {
  if (!$('from').value || !$('to').value) {
    $('count-out').textContent = 'Pick both dates.';
    return;
  }
  const n = mw.countWorkingDays($('from').value, $('to').value);
  $('count-out').textContent =
    `${n} working day(s) from ${$('from').value} to ${$('to').value} (both ends included)`;
});

function renderHolidays() {
  const year = Number($('year').value);
  $('holidays').innerHTML = mw.holidaysInYear(year).map((h) => `
    <tr>
      <td>${h.date}</td>
      <td>${h.nameEn}<br><small>${h.nameFr}</small></td>
      <td lang="ar" dir="rtl">${h.nameAr}</td>
      <td><span class="badge${h.estimated ? ' estimated' : ''}">${
        h.type}${h.estimated ? ' · estimated' : ''}</span></td>
    </tr>`).join('');
}
$('year').addEventListener('change', renderHolidays);
renderHolidays();
