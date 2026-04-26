// Persist a snapshot of the last submitted order so customers can re-load it.

const KEY = 'engadini.lastOrder';
const MAX_AGE_DAYS = 14;

export function saveLastOrder({ items, pickup }) {
  const snapshot = {
    savedAt: Date.now(),
    pickup,
    lines: items.map(line => ({
      itemId: line.item.id,
      qty: line.qty,
      modifiers: line.modifiers,
      note: line.note
    }))
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch (e) {
    console.warn('lastOrder save failed:', e.message);
  }
}

export function getLastOrder() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw);
    const ageDays = (Date.now() - snap.savedAt) / (1000 * 60 * 60 * 24);
    if (ageDays > MAX_AGE_DAYS) return null;
    return snap;
  } catch {
    return null;
  }
}

export function clearLastOrder() {
  localStorage.removeItem(KEY);
}
