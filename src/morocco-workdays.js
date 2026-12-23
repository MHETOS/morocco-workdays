/**
 * morocco-workdays — Moroccan public holidays and working-day arithmetic.
 *
 * No dependencies, no build step. Works in the browser (global
 * `MoroccoWorkdays`) and in Node (`const mw = require('./src/morocco-workdays')`).
 *
 * Dates are handled as `YYYY-MM-DD` strings (a `Date` is also accepted and
 * read in local time) so results never shift with the user's timezone.
 * Weekends are Saturday and Sunday.
 *
 * IMPORTANT — religious holidays: Eid al-Fitr, Eid al-Adha, 1 Muharram and
 * Eid al-Mawlid follow the Hijri calendar. Their Gregorian dates below are
 * estimates (2026 values as announced for that year; later years forecast)
 * and are only confirmed officially by the Ministry of Habous and Islamic
 * Affairs after the crescent moon is sighted, usually a day or two before.
 * Always confirm a religious-holiday date officially before relying on it
 * for a legal or administrative deadline. See README.md.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MoroccoWorkdays = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Fixed-date national holidays. `since` = first year observed, if recent. */
  const FIXED_HOLIDAYS = [
    { month: 1, day: 1, nameEn: "New Year's Day", nameFr: "Jour de l'An", nameAr: 'رأس السنة الميلادية' },
    { month: 1, day: 11, nameEn: 'Independence Manifesto Day', nameFr: "Anniversaire de la présentation du Manifeste de l'Indépendance", nameAr: 'ذكرى تقديم وثيقة الاستقلال' },
    { month: 1, day: 14, since: 2024, nameEn: 'Amazigh New Year (Yennayer)', nameFr: 'Nouvel An amazigh (Yennayer)', nameAr: 'رأس السنة الأمازيغية' },
    { month: 5, day: 1, nameEn: 'Labour Day', nameFr: 'Fête du Travail', nameAr: 'عيد الشغل' },
    { month: 7, day: 30, nameEn: 'Throne Day', nameFr: 'Fête du Trône', nameAr: 'عيد العرش' },
    { month: 8, day: 14, nameEn: 'Oued Ed-Dahab Day', nameFr: "Anniversaire de la récupération d'Oued Ed-Dahab", nameAr: 'ذكرى استرجاع وادي الذهب' },
    { month: 8, day: 20, nameEn: 'Revolution of the King and the People Day', nameFr: 'Anniversaire de la Révolution du Roi et du Peuple', nameAr: 'ذكرى ثورة الملك والشعب' },
    { month: 8, day: 21, nameEn: 'Youth Day', nameFr: 'Fête de la Jeunesse', nameAr: 'عيد الشباب' },
    { month: 10, day: 31, since: 2026, nameEn: 'Unity Day', nameFr: "Fête de l'Unité", nameAr: 'عيد الوحدة' },
    { month: 11, day: 6, nameEn: 'Green March Day', nameFr: 'Anniversaire de la Marche Verte', nameAr: 'ذكرى المسيرة الخضراء' },
    { month: 11, day: 18, nameEn: 'Independence Day', nameFr: "Fête de l'Indépendance", nameAr: 'عيد الاستقلال' },
  ];

  /**
   * Religious holidays by Gregorian year: start date + number of days off
   * in public administrations (the second Eid/Mawlid day may not apply in
   * the private sector — pass { secondReligiousDay: false } for that).
   * Every entry is an estimate unless `estimated: false`; see header note.
   */
  const RELIGIOUS_HOLIDAYS = {
    2026: [
      { start: '2026-03-20', days: 2, estimated: false, hijri: '1 Shawwal 1447', nameEn: 'Eid al-Fitr', nameFr: 'Aïd al-Fitr', nameAr: 'عيد الفطر' },
      { start: '2026-05-27', days: 2, estimated: false, hijri: '10 Dhu al-Hijjah 1447', nameEn: 'Eid al-Adha', nameFr: 'Aïd al-Adha', nameAr: 'عيد الأضحى' },
      { start: '2026-06-17', days: 1, estimated: false, hijri: '1 Muharram 1448', nameEn: 'Islamic New Year (1 Muharram)', nameFr: 'Nouvel An hégirien (1er Moharram)', nameAr: 'فاتح محرم' },
      { start: '2026-08-25', days: 2, estimated: false, hijri: '12 Rabi al-Awwal 1448', nameEn: 'Eid al-Mawlid', nameFr: 'Aïd al-Mawlid', nameAr: 'عيد المولد النبوي' },
    ],
    2027: [
      { start: '2027-03-10', days: 2, estimated: true, hijri: '1 Shawwal 1448', nameEn: 'Eid al-Fitr', nameFr: 'Aïd al-Fitr', nameAr: 'عيد الفطر' },
      { start: '2027-05-17', days: 2, estimated: true, hijri: '10 Dhu al-Hijjah 1448', nameEn: 'Eid al-Adha', nameFr: 'Aïd al-Adha', nameAr: 'عيد الأضحى' },
      { start: '2027-06-06', days: 1, estimated: true, hijri: '1 Muharram 1449', nameEn: 'Islamic New Year (1 Muharram)', nameFr: 'Nouvel An hégirien (1er Moharram)', nameAr: 'فاتح محرم' },
      { start: '2027-08-15', days: 2, estimated: true, hijri: '12 Rabi al-Awwal 1449', nameEn: 'Eid al-Mawlid', nameFr: 'Aïd al-Mawlid', nameAr: 'عيد المولد النبوي' },
    ],
    2028: [
      { start: '2028-02-28', days: 2, estimated: true, hijri: '1 Shawwal 1449', nameEn: 'Eid al-Fitr', nameFr: 'Aïd al-Fitr', nameAr: 'عيد الفطر' },
      { start: '2028-05-06', days: 2, estimated: true, hijri: '10 Dhu al-Hijjah 1449', nameEn: 'Eid al-Adha', nameFr: 'Aïd al-Adha', nameAr: 'عيد الأضحى' },
      { start: '2028-05-26', days: 1, estimated: true, hijri: '1 Muharram 1450', nameEn: 'Islamic New Year (1 Muharram)', nameFr: 'Nouvel An hégirien (1er Moharram)', nameAr: 'فاتح محرم' },
      { start: '2028-08-03', days: 2, estimated: true, hijri: '12 Rabi al-Awwal 1450', nameEn: 'Eid al-Mawlid', nameFr: 'Aïd al-Mawlid', nameAr: 'عيد المولد النبوي' },
    ],
  };

  const DAY_MS = 24 * 60 * 60 * 1000;

  function parseDate(input) {
    if (input instanceof Date) {
      if (Number.isNaN(input.getTime())) throw new TypeError('invalid Date');
      return Date.UTC(input.getFullYear(), input.getMonth(), input.getDate(), 12);
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(input).trim());
    if (!match) throw new TypeError(`expected YYYY-MM-DD, got: ${input}`);
    const [, y, m, d] = match.map(Number);
    const ms = Date.UTC(y, m - 1, d, 12);
    const check = new Date(ms);
    if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
      throw new TypeError(`not a real calendar date: ${input}`);
    }
    return ms;
  }

  function formatDate(ms) {
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  }

  function normalizeOptions(options) {
    const o = options || {};
    return {
      includeReligious: o.includeReligious !== false,
      secondReligiousDay: o.secondReligiousDay !== false,
      extraHolidays: new Set(o.extraHolidays || []),
    };
  }

  /** All holidays of a year, sorted: [{date, nameEn, nameFr, nameAr, type, estimated}] */
  function holidaysInYear(year, options) {
    const opts = normalizeOptions(options);
    const out = [];
    for (const h of FIXED_HOLIDAYS) {
      if (h.since && year < h.since) continue;
      out.push({
        date: formatDate(Date.UTC(year, h.month - 1, h.day, 12)),
        nameEn: h.nameEn, nameFr: h.nameFr, nameAr: h.nameAr,
        type: 'national', estimated: false,
      });
    }
    if (opts.includeReligious) {
      for (const h of RELIGIOUS_HOLIDAYS[year] || []) {
        const days = opts.secondReligiousDay ? h.days : 1;
        for (let i = 0; i < days; i += 1) {
          out.push({
            date: formatDate(parseDate(h.start) + i * DAY_MS),
            nameEn: i === 0 ? h.nameEn : `${h.nameEn} (second day)`,
            nameFr: i === 0 ? h.nameFr : `${h.nameFr} (deuxième jour)`,
            nameAr: h.nameAr,
            type: 'religious', estimated: h.estimated, hijri: h.hijri,
          });
        }
      }
    }
    for (const date of opts.extraHolidays) {
      if (Number(date.slice(0, 4)) === year) {
        out.push({ date, nameEn: 'Extra holiday', nameFr: 'Jour férié supplémentaire', nameAr: '', type: 'extra', estimated: false });
      }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }

  // Cache per (year, options) so day-by-day walks stay cheap.
  const holidayCache = new Map();
  function holidayMap(year, opts) {
    const key = `${year}|${opts.includeReligious}|${opts.secondReligiousDay}|${[...opts.extraHolidays].join(',')}`;
    if (!holidayCache.has(key)) {
      holidayCache.set(key, new Map(holidaysInYear(year, opts).map((h) => [h.date, h])));
    }
    return holidayCache.get(key);
  }

  function isWeekend(date) {
    const day = new Date(parseDate(date)).getUTCDay();
    return day === 0 || day === 6;
  }

  /** The holiday on that date, or null. */
  function holidayOn(date, options) {
    const opts = normalizeOptions(options);
    const key = formatDate(parseDate(date));
    return holidayMap(Number(key.slice(0, 4)), opts).get(key) || null;
  }

  function isHoliday(date, options) {
    return holidayOn(date, options) !== null;
  }

  function isWorkingDay(date, options) {
    return !isWeekend(date) && !isHoliday(date, options);
  }

  /**
   * Move `n` working days from `date` (negative moves backwards).
   * The start date itself is not counted; n = 0 returns the start date
   * unchanged, even if it is not a working day.
   */
  function addWorkingDays(date, n, options) {
    if (!Number.isInteger(n)) throw new TypeError('n must be an integer');
    let ms = parseDate(date);
    const step = n > 0 ? DAY_MS : -DAY_MS;
    let remaining = Math.abs(n);
    while (remaining > 0) {
      ms += step;
      if (isWorkingDay(formatDate(ms), options)) remaining -= 1;
    }
    return formatDate(ms);
  }

  /** Working days from start to end, both ends included. Negative if end < start. */
  function countWorkingDays(start, end, options) {
    let from = parseDate(start);
    let to = parseDate(end);
    if (from > to) return -countWorkingDays(end, start, options);
    let count = 0;
    while (from <= to) {
      if (isWorkingDay(formatDate(from), options)) count += 1;
      from += DAY_MS;
    }
    return count;
  }

  function nextWorkingDay(date, options) {
    return addWorkingDays(date, 1, options);
  }

  function previousWorkingDay(date, options) {
    return addWorkingDays(date, -1, options);
  }

  /** Deadline `workingDays` working days after `start` (start not counted). */
  function deadline(start, workingDays, options) {
    return addWorkingDays(start, workingDays, options);
  }

  /** Like deadline(), but also lists every skipped weekend/holiday. */
  function deadlineInfo(start, workingDays, options) {
    if (!Number.isInteger(workingDays) || workingDays < 0) {
      throw new TypeError('workingDays must be a non-negative integer');
    }
    let ms = parseDate(start);
    const skipped = [];
    let remaining = workingDays;
    while (remaining > 0) {
      ms += DAY_MS;
      const date = formatDate(ms);
      const holiday = holidayOn(date, options);
      if (holiday) skipped.push({ date, reason: holiday.nameEn, estimated: holiday.estimated });
      else if (isWeekend(date)) skipped.push({ date, reason: 'Weekend', estimated: false });
      else remaining -= 1;
    }
    return { start: formatDate(parseDate(start)), deadline: formatDate(ms), workingDays, skipped };
  }

  /** First holiday strictly after `date` (searches this year, then next). */
  function nextHoliday(date, options) {
    const key = formatDate(parseDate(date));
    const year = Number(key.slice(0, 4));
    for (const y of [year, year + 1]) {
      const found = holidaysInYear(y, options).find((h) => h.date > key);
      if (found) return found;
    }
    return null;
  }

  return {
    FIXED_HOLIDAYS,
    RELIGIOUS_HOLIDAYS,
    holidaysInYear,
    holidayOn,
    isHoliday,
    isWeekend,
    isWorkingDay,
    addWorkingDays,
    countWorkingDays,
    workingDaysBetween: countWorkingDays,
    nextWorkingDay,
    previousWorkingDay,
    deadline,
    deadlineInfo,
    nextHoliday,
  };
});
