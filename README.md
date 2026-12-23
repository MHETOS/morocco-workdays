# morocco-workdays

Moroccan public holidays and working-day arithmetic for Node and the
browser — add working days, count them between two dates, and compute
deadlines that skip weekends and holidays. No dependencies, no build step,
no CDN.

## Why

Generic business-day libraries know nothing about Yennayer, the Green
March anniversary, or Eid. If you build software for Morocco — school
projects, admin tools, deadline calculators — you end up hard-coding this
calendar by hand. This is that calendar, as a small tested library with
names in English, French and Arabic.

## Features

- **11 fixed national holidays**, including Amazigh New Year (Yennayer,
  14 January, since 2024) and Unity Day (31 October, since 2026), each
  with `nameEn`, `nameFr` and `nameAr`.
- **4 religious holidays** (Eid al-Fitr, Eid al-Adha, 1 Muharram,
  Eid al-Mawlid) with Hijri dates and an `estimated` flag — see the
  disclaimer below.
- **Working-day arithmetic**: `addWorkingDays`, `countWorkingDays`,
  `nextWorkingDay`, `previousWorkingDay`, `isWorkingDay`, `isHoliday`,
  `nextHoliday`.
- **Deadline calculator** with `deadlineInfo()`, which explains exactly
  which weekends and holidays were skipped.
- **Options** for real-world variants: `{ secondReligiousDay: false }`
  for private-sector calendars, `{ includeReligious: false }`, and
  `{ extraHolidays: ['2026-01-02'] }` for company/bridge days.
- **Timezone-safe**: dates are `YYYY-MM-DD` strings in and out, so results
  never shift because of the user's timezone.
- **Demo page** (`demo/index.html`) that runs by just opening the file.

> **Disclaimer — religious holiday dates.** Eid al-Fitr, Eid al-Adha,
> 1 Muharram and Eid al-Mawlid follow the Hijri (lunar) calendar, so their
> Gregorian dates move ~11 days earlier every year. The dataset carries
> the announced 2026 dates and **estimated** dates for 2027–2028 (flagged
> `estimated: true`). In Morocco the official date is confirmed by the
> Ministry of Habous and Islamic Affairs only after the crescent moon is
> sighted, usually a day or two before, and can differ by a day from any
> forecast. **Always confirm a religious-holiday date officially before
> relying on it for a legal or administrative deadline.** Years outside
> 2026–2028 return the fixed national holidays only.

## Quickstart

### Node

```bash
git clone https://github.com/MHETOS/morocco-workdays.git
cd morocco-workdays
node tests/morocco-workdays.test.js   # self-check, no npm install needed
```

```js
const mw = require('./src/morocco-workdays');

mw.isWorkingDay('2026-01-14');                  // false — Yennayer
mw.addWorkingDays('2026-01-02', 5);             // '2026-01-09'
mw.countWorkingDays('2026-01-01', '2026-01-31'); // 20
mw.deadline('2026-03-19', 2);                   // '2026-03-24' (skips Eid al-Fitr)
mw.nextHoliday('2026-12-23');                   // New Year's Day, 2027-01-01
mw.holidaysInYear(2026).length;                 // 18
```

### Browser / demo

Open `demo/index.html` in any browser (double-click works), or include the
library in your own page:

```html
<script src="src/morocco-workdays.js"></script>
<script>
  const info = MoroccoWorkdays.deadlineInfo('2026-03-19', 10);
  console.log(info.deadline, info.skipped);
</script>
```

### Example output

```js
mw.deadlineInfo('2026-03-19', 2);
// {
//   start: '2026-03-19',
//   deadline: '2026-03-24',
//   workingDays: 2,
//   skipped: [
//     { date: '2026-03-20', reason: 'Eid al-Fitr', estimated: false },
//     { date: '2026-03-21', reason: 'Eid al-Fitr (second day)', estimated: false },
//     { date: '2026-03-22', reason: 'Weekend', estimated: false }
//   ]
// }
```

## API

| Function | Returns |
| --- | --- |
| `holidaysInYear(year, options?)` | sorted `[{date, nameEn, nameFr, nameAr, type, estimated, hijri?}]` |
| `holidayOn(date, options?)` | the holiday object, or `null` |
| `isHoliday(date, options?)` / `isWeekend(date)` / `isWorkingDay(date, options?)` | boolean |
| `addWorkingDays(date, n, options?)` | `YYYY-MM-DD` (negative `n` goes backwards; start not counted) |
| `countWorkingDays(start, end, options?)` | working days, both ends included, signed |
| `nextWorkingDay(date)` / `previousWorkingDay(date)` | `YYYY-MM-DD` |
| `deadline(start, workingDays, options?)` | `YYYY-MM-DD` |
| `deadlineInfo(start, workingDays, options?)` | `{start, deadline, workingDays, skipped[]}` |
| `nextHoliday(date, options?)` | first holiday strictly after `date` |

Weekends are Saturday and Sunday. The default calendar is the
public-administration one (both days of each Eid and of Mawlid, 18 days
off in 2026); pass `{ secondReligiousDay: false }` if your private-sector
calendar only observes the first religious day.

## Tests

```bash
node tests/morocco-workdays.test.js
# or: node --test tests/   /   npm test
```

```text
ℹ tests 10
ℹ pass 10
ℹ fail 0
```

## Tech

- Plain JavaScript (UMD wrapper: Node `require` + browser global)
- `node:test` + `node:assert` for tests — still zero dependencies
- Demo: static HTML/CSS/JS, no CDN, works offline from `file://`

## Project layout

```text
src/morocco-workdays.js        the library + holiday dataset
demo/index.html, demo.css, demo.js   deadline/count/holiday demo page
tests/morocco-workdays.test.js
package.json                   metadata only; nothing to install
```

## Roadmap

- Extend the religious-holiday dataset year by year as dates are announced
- Optional bridge-day ("pont") suggestions around long weekends
- TypeScript type definitions
- Darija names alongside EN/FR/AR

## License

MIT © 2026 WAHBI Mohamed Amine — see [LICENSE](LICENSE).
