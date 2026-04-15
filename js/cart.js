// Cart state — plain object, no persistence (refreshing clears cart by design)

const state = {
  items: {}  // { [itemId]: { item: MenuItem, qty: number } }
};

const listeners = [];

export function addItem(item) {
  if (state.items[item.id]) {
    state.items[item.id].qty += 1;
  } else {
    state.items[item.id] = { item, qty: 1 };
  }
  _notify();
}

export function removeItem(itemId) {
  if (!state.items[itemId]) return;
  state.items[itemId].qty -= 1;
  if (state.items[itemId].qty <= 0) {
    delete state.items[itemId];
  }
  _notify();
}

export function clearCart() {
  state.items = {};
  _notify();
}

export function getItems() {
  return Object.values(state.items);
}

export function getCount() {
  return Object.values(state.items).reduce((sum, e) => sum + e.qty, 0);
}

export function getTotal() {
  return Object.values(state.items).reduce((sum, e) => sum + e.item.price * e.qty, 0);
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
