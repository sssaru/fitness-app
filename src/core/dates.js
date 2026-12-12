// Datums-Helfer. Tage werden als lokale Schlüssel 'JJJJ-MM-TT' gespeichert.

export const WD_SHORT = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
export const WD_LONG = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
export const M_SHORT = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
export const M_LONG = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

const pad = (n) => String(n).padStart(2, '0');

export function dayKey(d = new Date()) {
  d = new Date(d);
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

export function fromKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** 0 = Montag */
export function weekday(d) {
  return (new Date(d).getDay() + 6) % 7;
}

export function startOfWeek(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return addDays(x, -weekday(x));
}

export function sameDay(a, b) {
  return dayKey(a) === dayKey(b);
}

export function daysBetween(a, b) {
  const A = new Date(a); A.setHours(0, 0, 0, 0);
  const B = new Date(b); B.setHours(0, 0, 0, 0);
  return Math.round((B - A) / 86400000);
}

export function longDate(d = new Date()) {
  d = new Date(d);
  return WD_LONG[weekday(d)] + ', ' + d.getDate() + '. ' + M_LONG[d.getMonth()];
}

export function shortDate(d) {
  d = new Date(d);
  return d.getDate() + '.' + (d.getMonth() + 1) + '.';
}

export function weekLabel(start) {
  const end = addDays(start, 6);
  if (start.getMonth() === end.getMonth()) return start.getDate() + '.–' + end.getDate() + '. ' + M_SHORT[end.getMonth()] + '. ' + end.getFullYear();
  return start.getDate() + '. ' + M_SHORT[start.getMonth()] + '.–' + end.getDate() + '. ' + M_SHORT[end.getMonth()] + '. ' + end.getFullYear();
}

export function mmss(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
}

export function hm(min) {
  min = Math.round(min);
  const h = Math.floor(min / 60), m = min % 60;
  return h ? h + ' h ' + pad(m) : m + ' Min.';
}
