// Pure trip logic: no DOM, no storage. Everything here is unit-testable with `npm test`.

const MS_PER_DAY = 86_400_000;

/** Number of days in a trip, inclusive of start and end date (ISO yyyy-mm-dd). */
export function dayCount(start, end) {
  if (!start || !end) return 0;
  const diff = new Date(end) - new Date(start);
  if (!Number.isFinite(diff) || diff < 0) return 0;
  return Math.round(diff / MS_PER_DAY) + 1;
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
export function addStop(stops, stop) {
  const name = (stop.name || '').trim();
  if (!name || !stop.date) return stops;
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

/** Default things to pack for a winter trip. Returns a fresh array. */
export function defaultPacking() {
  return [
    'Warm jacket',
    'Gloves and cap',
    'Power bank',
    'Phone charger',
    'CNIC and cash',
    'Medicines',
  ].map((label) => ({ label, done: false }));
}

/** Add a packing item. Returns a new array; ignores empty or duplicate labels. */
export function addPackingItem(items, label) {
  const clean = (label || '').trim();
  if (!clean) return items;
  if (items.some((item) => item.label.toLowerCase() === clean.toLowerCase())) return items;
  return [...items, { label: clean, done: false }];
}

/** Tick or untick the packing item at `index`. Returns a new array. */
export function togglePackingItem(items, index) {
  return items.map((item, i) => (i === index ? { ...item, done: !item.done } : item));
}

/** Remove the packing item at `index`. Returns a new array. */
export function removePackingItem(items, index) {
  return items.filter((_, i) => i !== index);
}

/** Summary values for the "Trip at a glance" card. */
export function tripSummary(trip) {
  return {
    days: dayCount(trip.start, trip.end),
    stops: trip.stops.length,
    budget: total(trip.expenses),
  };
}
