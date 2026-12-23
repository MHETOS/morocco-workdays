/**
 * Self-check tests, no dependencies.
 * Run:  node tests/morocco-workdays.test.js     (or: node --test tests/)
 */
'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const mw = require('../src/morocco-workdays');

test('2026 has 11 national + 7 religious days off', () => {
  const holidays = mw.holidaysInYear(2026);
  assert.equal(holidays.length, 18);
  assert.equal(holidays.filter((h) => h.type === 'national').length, 11);
  assert.equal(holidays.filter((h) => h.type === 'religious').length, 7);
  assert.ok(holidays.some((h) => h.date === '2026-01-14' && /Yennayer/.test(h.nameEn)));
  assert.ok(holidays.some((h) => h.date === '2026-10-31' && h.nameEn === 'Unity Day'));
});

test('recent holidays respect their first year', () => {
  assert.equal(mw.isHoliday('2025-10-31'), false); // Unity Day starts 2026
  assert.equal(mw.isHoliday('2026-10-31'), true);
  assert.equal(mw.isHoliday('2023-01-14'), false); // Yennayer starts 2024
  assert.equal(mw.isHoliday('2024-01-14'), true);
});

test('working day = not weekend, not holiday', () => {
  assert.equal(mw.isWorkingDay('2026-01-01'), false); // Thursday, New Year
  assert.equal(mw.isWorkingDay('2026-01-02'), true); // Friday
  assert.equal(mw.isWorkingDay('2026-01-03'), false); // Saturday
  assert.equal(mw.isWorkingDay('2026-01-14'), false); // Yennayer
  assert.equal(mw.holidayOn('2026-11-18').nameEn, 'Independence Day');
  assert.equal(mw.holidayOn('2026-11-19'), null);
});

test('addWorkingDays skips weekends and holidays, both directions', () => {
  assert.equal(mw.addWorkingDays('2026-01-02', 1), '2026-01-05'); // Fri -> Mon
  assert.equal(mw.addWorkingDays('2025-12-31', 1), '2026-01-02'); // Jan 1 is a holiday
  assert.equal(mw.addWorkingDays('2026-01-05', -1), '2026-01-02');
  assert.equal(mw.addWorkingDays('2026-01-03', 0), '2026-01-03'); // unchanged
  assert.equal(mw.nextWorkingDay('2026-01-02'), '2026-01-05');
  assert.equal(mw.previousWorkingDay('2026-01-05'), '2026-01-02');
});

test('countWorkingDays is inclusive and signed', () => {
  // January 2026: 31 days - 9 weekend days - Jan 1 & Jan 14 (Jan 11 is a Sunday)
  assert.equal(mw.countWorkingDays('2026-01-01', '2026-01-31'), 20);
  assert.equal(mw.countWorkingDays('2026-01-31', '2026-01-01'), -20);
  assert.equal(mw.countWorkingDays('2026-01-02', '2026-01-02'), 1);
});

test('deadline calculation explains what it skipped', () => {
  // Thu 19 Mar 2026 + 2 working days: Eid al-Fitr Fri/Sat, weekend, then Mon/Tue.
  const info = mw.deadlineInfo('2026-03-19', 2);
  assert.equal(info.deadline, '2026-03-24');
  assert.equal(mw.deadline('2026-03-19', 2), '2026-03-24');
  assert.ok(info.skipped.some((s) => s.date === '2026-03-20' && /Eid al-Fitr/.test(s.reason)));
  assert.ok(info.skipped.some((s) => s.reason === 'Weekend'));
});

test('religious dates are flagged estimated beyond the announced year', () => {
  const eid2026 = mw.holidaysInYear(2026).find((h) => h.nameEn === 'Eid al-Fitr');
  const eid2027 = mw.holidaysInYear(2027).find((h) => h.nameEn === 'Eid al-Fitr');
  assert.equal(eid2026.estimated, false);
  assert.equal(eid2027.estimated, true);
});

test('private-sector option drops the second religious day', () => {
  assert.equal(mw.isHoliday('2026-05-28'), true); // Eid al-Adha, second day
  assert.equal(mw.isHoliday('2026-05-28', { secondReligiousDay: false }), false);
  assert.equal(mw.isWorkingDay('2026-05-28', { secondReligiousDay: false }), true);
  assert.equal(mw.holidaysInYear(2026, { includeReligious: false }).length, 11);
});

test('extra holidays and next holiday', () => {
  const opts = { extraHolidays: ['2026-01-02'] };
  assert.equal(mw.isWorkingDay('2026-01-02', opts), false);
  assert.equal(mw.addWorkingDays('2025-12-31', 1, opts), '2026-01-05');
  assert.equal(mw.nextHoliday('2026-12-23').date, '2027-01-01');
});

test('invalid input throws instead of guessing', () => {
  assert.throws(() => mw.isWorkingDay('2026-02-30'), TypeError);
  assert.throws(() => mw.isWorkingDay('23/12/2026'), TypeError);
  assert.throws(() => mw.addWorkingDays('2026-01-02', 1.5), TypeError);
});
