// Cart state — plain object, no persistence (refreshing clears cart by design).
// Lines are keyed by composite (itemId + sorted modifier state + note) so two
// "Kota Russian" with different modifiers are separate lines.

const state = {
  items: {}  // { [lineKey]: { item, qty, modifiers, note, unitPrice, lineTotal } }
};

const listeners = [];

function lineKey(itemId, modifiers, note) {
  const modPart = Object.entries(modifiers || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|');
  const notePart = (note || '').trim();
  return `${itemId}::${modPart}::${notePart}`;
}

function computeUnitPrice(item, modifiers) {
  let price = item.price;
  if (item.modifiers && modifiers) {
    item.modifiers.forEach(m => {
      if (m.type === 'extra' && modifiers[m.id] === 'add') price += m.priceAdd || 0;
    });
  }
  return price;
}

export function addItem(item, modifiers = {}, note = '', qty = 1) {
  const key = lineKey(item.id, modifiers, note);
  if (state.items[key]) {
    state.items[key].qty += qty;
    state.items[key].lineTotal = state.items[key].unitPrice * state.items[key].qty;
  } else {
    const unitPrice = computeUnitPrice(item, modifiers);
    state.items[key] = {
      item, qty, modifiers, note,
      unitPrice,
      lineTotal: unitPrice * qty
    };
  }
  _notify();
}

export function setQty(key, qty) {
  if (!state.items[key]) return;
  if (qty <= 0) {
    delete state.items[key];
  } else {
    state.items[key].qty = qty;
    state.items[key].lineTotal = state.items[key].unitPrice * qty;
  }
  _notify();
}

export function removeLine(key) {
  delete state.items[key];
  _notify();
}

export function clearCart() {
  state.items = {};
  _notify();
}

export function getItems() {
  return Object.entries(state.items).map(([key, line]) => ({ key, ...line }));
}

export function getCount() {
  return Object.values(state.items).reduce((s, e) => s + e.qty, 0);
}

export function getTotal() {
  return Object.values(state.items).reduce((s, e) => s + e.lineTotal, 0);
}

export function isEmpty() {
  return Object.keys(state.items).length === 0;
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => { const i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); };
}

function _notify() {
  listeners.forEach(fn => fn({ items: getItems(), count: getCount(), total: getTotal() }));
}
