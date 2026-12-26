// Pure trip logic: no DOM, no storage. Everything here is unit-testable with `npm test`.

const MS_PER_DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Whether an ISO yyyy-mm-dd date falls within [start, end] (inclusive). */
export function isDateInRange(date, start, end) {
  if (!date) return false;
  if (start && date < start) return false;
  if (end && date > end) return false;
  return true;
}

/** "26 Dec 2026" */
export function formatDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return iso || '';
  const [, year, month, day] = match;
  const name = MONTHS[Number(month) - 1];
  return name ? `${Number(day)} ${name} ${year}` : iso;
}

/** Error message when a stop date is outside [start, end], or "". */
export function stopDateError(date, start, end) {
  if (isDateInRange(date, start, end)) return '';
  if (start && end) return `Choose a date between ${formatDate(start)} and ${formatDate(end)}.`;
  if (start) return `Choose a date on or after ${formatDate(start)}.`;
  if (end) return `Choose a date on or before ${formatDate(end)}.`;
  return '';
}

/** Number of days in a trip, from start to end date (ISO yyyy-mm-dd). */
export function dayCount(start, end) {
  if (!start || !end) return 0;
  const diff = new Date(end) - new Date(start);
  if (!Number.isFinite(diff)) return 0;
  return Math.max(0, Math.round(diff / MS_PER_DAY));
}

/** Sum of all expense amounts, in PKR. */
export function total(expenses) {
  let sum = 0;
  for (let i = 0; i < expenses.length; i++) {
    sum += Number(expenses[i].amount) || 0;
  }
  return sum;
}

/** Convert a PKR amount to USD, given the rate in PKR per 1 USD. */
export function toUSD(pkr, pkrPerUsd) {
  if (!(pkrPerUsd > 0)) return 0;
  return pkr / pkrPerUsd;
}

/** Stops in the order they are shown: by date, earliest first. */
export function sortStops(stops) {
  return [...stops].sort((a, b) => a.date.localeCompare(b.date));
}

/** Remove the stop at `index` as shown on screen. Returns a new array. */
export function removeStop(stops, index) {
  return sortStops(stops).filter((_, i) => i !== index);
}

/** Add a stop. Returns a new array. */
export function addStop(stops, stop, range) {
  const name = (stop.name || '').trim();
  if (!name || !stop.date) return stops;
  if (range && !isDateInRange(stop.date, range.start, range.end)) return stops;
  return [...stops, { name, date: stop.date }];
}

/** Remove the expense at `index`. Returns a new array. */
export function removeExpense(expenses, index) {
  return expenses.filter((_, i) => i !== index);
}

/** Add an expense. Returns a new array. */
export function addExpense(expenses, expense) {
  const label = (expense.label || '').trim();
  const amount = Number(expense.amount);
  if (!label || !(amount > 0)) return expenses;
  return [...expenses, { label, amount }];
}

/** "Rs 12,500" */
export function formatPKR(n) {
  return 'Rs ' + Math.round(n).toLocaleString('en-US');
}

/** "$44.64" */
export function formatUSD(n) {
  return '$' + n.toFixed(2);
}

/** Summary values for the "Trip at a glance" card. */
export function tripSummary(trip) {
  return {
    days: dayCount(trip.start, trip.end),
    stops: trip.stops.length,
    budget: total(trip.expenses),
  };
}
