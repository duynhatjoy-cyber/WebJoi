const SEARCH_STORAGE_KEY = 'joi_booking_search_state';

const pad = (n) => String(n).padStart(2, '0');
export const toLocalISO = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function getDefaultSearchState() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const checkout = new Date(today);
  checkout.setDate(today.getDate() + 3);
  return {
    destination: 'all',
    checkin: toLocalISO(tomorrow),
    checkout: toLocalISO(checkout),
    adults: 2,
    children: 0,
    childAges: [],
    rooms: 1,
    promoCode: ''
  };
}

export function loadSearchState() {
  const defaults = getDefaultSearchState();
  try {
    const raw = sessionStorage.getItem(SEARCH_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      childAges: Array.isArray(parsed.childAges) ? parsed.childAges : []
    };
  } catch {
    return defaults;
  }
}

export function saveSearchState(partial) {
  const current = loadSearchState();
  const next = { ...current, ...partial };
  try {
    sessionStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function syncChildAges(prevAges, nextCount) {
  const next = [...(prevAges || [])];
  while (next.length < nextCount) next.push(6);
  return next.slice(0, nextCount);
}

export function calculateChildSurcharge(childAges = [], nights = 1) {
  if (!Array.isArray(childAges) || childAges.length === 0) return 0;
  const perNight = childAges.reduce((sum, age) => {
    const a = Number(age) || 0;
    if (a < 6) return sum;
    if (a <= 11) return sum + 250000;
    return sum + 350000;
  }, 0);
  return perNight * Math.max(1, nights);
}
