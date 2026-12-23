// What the App Store's little objects (town-objects.js) do: sums, gears and dates.

const compute = (a, op, b) => ({ '+': a + b, '−': a - b, '×': a * b, '÷': a / b }[op]);
const show = (n) => {
  if (!Number.isFinite(n)) return 'Error';
  const text = String(parseFloat(n.toPrecision(9)));
  return text.length > 10 ? n.toExponential(4) : text;
};
export const start = { text: '0', total: null, op: null, fresh: true };

export function press(s, key) {
  if (key === 'C') return start;
  if (s.text === 'Error') s = start;
  const value = parseFloat(s.text);
  if (/[0-9]/.test(key)) {
    if (s.fresh) return { ...s, text: key, fresh: false };
    return s.text.length >= 9 ? s : { ...s, text: s.text === '0' ? key : s.text + key };
  }
  if (key === '.') {
    if (s.fresh) return { ...s, text: '0.', fresh: false };
    return s.text.includes('.') ? s : { ...s, text: s.text + '.' };
  }
  if (key === '√') return { ...s, text: show(Math.sqrt(value)), fresh: true, ready: true };
  if (key === 'x²') return { ...s, text: show(value * value), fresh: true, ready: true };
  // + − × ÷ =
  const pending = s.op && (!s.fresh || s.ready);
  const total = pending ? compute(s.total, s.op, value) : value;
  return { text: show(total), total, op: key === '=' ? null : key, fresh: true, ready: false };
}

export const spoken = { C: 'clear', '√': 'square root', 'x²': 'squared', '÷': 'divide', '×': 'times', '−': 'minus', '+': 'plus', '.': 'point', '=': 'equals' };

const TOOTH = 1.7; // gear radius per tooth
export function gearPath(teeth) {
  const step = (Math.PI * 2) / teeth;
  const points = [];
  for (let i = 0; i < teeth; i++) {
    [[-0.31, -2], [-0.15, 1.8], [0.15, 1.8], [0.31, -2]].forEach(([turn, out]) => {
      const a = (i + turn) * step;
      const r = teeth * TOOTH + out;
      points.push(`${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`);
    });
  }
  return `M${points.join('L')}Z`;
}

const on = (month, day) => (year) => new Date(year, month - 1, day);

// Western Easter, by the usual (Meeus/Jones/Butcher) formula.
function easter(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const g = Math.floor((8 * b + 13) / 25);
  const h = (19 * a + b - Math.floor(b / 4) - g + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

// The fourth Thursday of November.
const thanksgiving = (year) => new Date(year, 10, 22 + ((11 - new Date(year, 10, 1).getDay()) % 7));

// The last Monday of May.
const memorialDay = (year) => new Date(year, 4, 31 - ((new Date(year, 4, 31).getDay() + 6) % 7));

// The first Monday of September.
const laborDay = (year) => new Date(year, 8, 1 + ((8 - new Date(year, 8, 1).getDay()) % 7));

const dates = [
  [on(1, 1), "New Year's Day"],
  [on(2, 14), "Valentine's Day"],
  [on(3, 17), "St. Patrick's Day"],
  [easter, 'Easter'],
  [memorialDay, 'Memorial Day'],
  [on(7, 4), 'the Fourth of July'],
  [laborDay, 'Labor Day'],
  [on(10, 31), 'Halloween'],
  [thanksgiving, 'Thanksgiving'],
  [on(12, 25), 'Christmas'],
];

export function upcoming(today) {
  const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dates
    .map(([when, name]) => {
      let date = when(midnight.getFullYear());
      if (date < midnight) date = when(midnight.getFullYear() + 1);
      return { name, days: Math.round((date - midnight) / 86400000) };
    })
    .sort((a, b) => a.days - b.days);
}

// the next one, going by the date in San Francisco: for when the page is made on the server
export const nextHoliday = () => upcoming(new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })))[0].name;
