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

/** Summary values for the "Trip at a glance" card. */
export function tripSummary(trip) {
  return {
    days: dayCount(trip.start, trip.end),
    stops: trip.stops.length,
    budget: total(trip.expenses),
  };
}

// Typical seasonal weather for well-known stops: [low, high, condition]
// for winter (Dec-Feb) and summer (Jun-Aug). These are planning estimates,
// not a live forecast, so the app needs no external weather API.
const STOP_WEATHER = [
  ['hunza', [-4, 6, 'Snow possible'], [14, 27, 'Mild and sunny']],
  ['karimabad', [-4, 6, 'Snow possible'], [14, 27, 'Mild and sunny']],
  ['attabad', [-3, 7, 'Snow possible'], [15, 28, 'Mild and sunny']],
  ['skardu', [-8, 3, 'Snow likely'], [12, 27, 'Mild and sunny']],
  ['gilgit', [-3, 10, 'Cold and dry'], [18, 36, 'Hot and dry']],
  ['murree', [-2, 8, 'Snow possible'], [16, 27, 'Pleasant, rain possible']],
  ['naran', [-6, 4, 'Snow likely'], [10, 24, 'Cool and pleasant']],
  ['kaghan', [-6, 4, 'Snow likely'], [10, 24, 'Cool and pleasant']],
  ['swat', [0, 13, 'Cold, rain possible'], [20, 34, 'Warm']],
  ['mingora', [0, 13, 'Cold, rain possible'], [20, 34, 'Warm']],
  ['chitral', [-2, 10, 'Cold and dry'], [18, 35, 'Hot and dry']],
  ['islamabad', [3, 18, 'Cool and foggy mornings'], [24, 38, 'Hot, rain possible']],
  ['lahore', [5, 19, 'Cool and foggy mornings'], [27, 42, 'Very hot']],
  ['karachi', [12, 26, 'Mild and breezy'], [27, 36, 'Hot and humid']],
  ['peshawar', [4, 18, 'Cool'], [25, 41, 'Very hot']],
  ['quetta', [-2, 12, 'Cold and dry'], [20, 36, 'Hot and dry']],
  ['multan', [5, 20, 'Cool'], [28, 44, 'Very hot']],
  ['faisalabad', [5, 19, 'Cool and foggy mornings'], [27, 42, 'Very hot']],
];

/**
 * Seasonal weather estimate for a stop, or null for unknown places.
 * Returns { low, high, condition } with temperatures in °C.
 */
export function weatherEstimate(name, date) {
  const key = (name || '').toLowerCase();
  const place = STOP_WEATHER.find(([placeName]) => key.includes(placeName));
  if (!place) return null;
  const month = Number((date || '').slice(5, 7));
  const [, winter, summer] = place;
  if (month === 12 || month <= 2) return { low: winter[0], high: winter[1], condition: winter[2] };
  if (month >= 6 && month <= 8) return { low: summer[0], high: summer[1], condition: summer[2] };
  return {
    low: Math.round((winter[0] + summer[0]) / 2),
    high: Math.round((winter[1] + summer[1]) / 2),
    condition: 'Mild',
  };
}
