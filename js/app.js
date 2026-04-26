import { MENU, CATEGORIES, getByCategory } from './menu.js';
import { addItem, setQty, getCount, getTotal, getItems, isEmpty, clearCart, subscribe as cartSubscribe } from './cart.js';
import { submitOrder } from './orders.js';
import { saveLastOrder, getLastOrder } from './lastOrder.js';
import { REVIEWS, REVIEWS_HEADLINE } from './reviews.js';

// ── Open/Closed status ──────────────────────────────
const OPEN_HOUR = 7.5;   // 7:30
const CLOSE_HOUR = 18;   // 18:00

function isOpen() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= OPEN_HOUR * 60 && mins < CLOSE_HOUR * 60;
}

function formatHour(h) {
  const hour = Math.floor(h);
  const m = Math.round((h - hour) * 60);
  const suffix = hour >= 12 ? 'pm' : 'am';
  const displayH = ((hour + 11) % 12) + 1;
  return m === 0 ? `${displayH}${suffix}` : `${displayH}:${String(m).padStart(2,'0')}${suffix}`;
}

function updateOpenStatus() {
  const el = document.getElementById('navStatus');
  if (isOpen()) {
    el.textContent = `Open · til ${formatHour(CLOSE_HOUR)}`;
    el.className = 'nav-status';
  } else {
    el.textContent = `Closed · opens ${formatHour(OPEN_HOUR)}`;
    el.className = 'nav-status closed';
  }
}

// ── Category tabs ────────────────────────────────────
let activeCategory = 'kotas';

function renderTabs() {
  const container = document.getElementById('categoryTabs');
  container.innerHTML = CATEGORIES.map(cat => `
    <button class="tab ${cat.id === activeCategory ? 'active' : ''}"
            onclick="setCategory('${cat.id}')">
      ${cat.label}
    </button>
  `).join('');
}

window.setCategory = function(catId) {
  activeCategory = catId;
  renderTabs();
  renderMenu();
};

// ── Menu render ──────────────────────────────────────
function renderMenu() {
  const items = getByCategory(activeCategory);
  const featured = items.filter(i => i.featured);
  const list = items.filter(i => !i.featured);

  document.getElementById('sectionCount').textContent =
    `${items.length} item${items.length !== 1 ? 's' : ''}`;

  const featuredEl = document.getElementById('featuredScroll');
  const dividerEl  = document.getElementById('menuDivider');
  const listEl     = document.getElementById('listItems');

  if (featured.length > 0) {
    featuredEl.style.display = 'flex';
    featuredEl.innerHTML = featured.map(item => `
      <div class="featured-card" onclick="handleItemTap('${item.id}')">
        <div class="card-img">
          ${item.image
            ? `<img src="/assets/food/${item.image}" alt="${item.name}" loading="lazy"
                   onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
            : ''}
          <div class="card-img-fallback"
               style="display:${item.image ? 'none' : 'flex'};
                      background:linear-gradient(135deg,#d4890a,#a0522d)">
            ${item.emoji}
          </div>
        </div>
        <div class="card-body">
          <div class="card-name">${item.name}</div>
          <div class="card-desc">${item.desc}</div>
          <div class="card-footer">
            <div class="card-price"><small>R</small>${item.price}</div>
            <button class="add-btn" onclick="event.stopPropagation();handleAdd('${item.id}')">+</button>
          </div>
        </div>
      </div>
    `).join('');
  } else {
    featuredEl.style.display = 'none';
  }

  if (list.length > 0) {
    dividerEl.style.display = featured.length > 0 ? 'block' : 'none';
    listEl.innerHTML = list.map(item => `
      <div class="list-item" onclick="handleItemTap('${item.id}')">
        <div class="list-thumb">
          ${item.image
            ? `<img src="/assets/food/${item.image}" alt="${item.name}" loading="lazy"
                   onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
               <span class="list-thumb-fallback" style="display:none;background:${thumbBg(item.category)}">${item.emoji}</span>`
            : `<span class="list-thumb-fallback" style="background:${thumbBg(item.category)}">${item.emoji}</span>`}
        </div>
        <div class="list-info">
          <div class="list-name">${item.name}</div>
          <div class="list-desc">${item.desc}</div>
        </div>
        <div class="list-right">
          <div class="list-price"><small>R</small>${item.price}</div>
          <button class="list-add" onclick="event.stopPropagation();handleAdd('${item.id}')">+</button>
        </div>
      </div>
    `).join('');
  } else {
    dividerEl.style.display = 'none';
    listEl.innerHTML = '';
  }
}

function thumbBg(category) {
  return {
    kotas:    'linear-gradient(135deg,#d4890a,#a0522d)',
    magwinya: 'linear-gradient(135deg,#8B4513,#D2691E)',
    chips:    'linear-gradient(135deg,#F4C430,#DAA520)',
    drinks:   'linear-gradient(135deg,#1565C0,#0D47A1)'
  }[category] || '#eee';
}

// ── Cart UI ──────────────────────────────────────────
function updateCartUI({ count, total }) {
  document.getElementById('cartCount').textContent = count;
  document.getElementById('stripCount').textContent = count;
  document.getElementById('stripTotal').textContent = total;
  const strip = document.getElementById('orderStrip');
  strip.style.display = count > 0 ? 'flex' : 'none';
  document.getElementById('waFloat').classList.toggle('lifted', count > 0);
}

// ── Customisation modal ──────────────────────────────
const modState = {
  item: null,
  modifiers: {},
  qty: 1,
  note: ''
};

window.handleItemTap = function(itemId) {
  const item = MENU.find(i => i.id === itemId);
  if (!item) return;
  if (!item.modifiers || item.modifiers.length === 0) {
    addItem(item);
    return;
  }
  openModModal(item);
};

window.handleAdd = function(itemId) {
  // Same path as tapping the row — opens modal if modifiers exist
  handleItemTap(itemId);
};

function openModModal(item) {
  modState.item = item;
  modState.qty = 1;
  modState.note = '';
  modState.modifiers = {};
  item.modifiers.forEach(m => {
    if (m.type === 'toggle') modState.modifiers[m.id] = m.defaultOn ? 'in' : 'skip';
    if (m.type === 'extra')  modState.modifiers[m.id] = 'off';
  });

  const imgEl = document.getElementById('modImg');
  imgEl.innerHTML = item.image
    ? `<img src="/assets/food/${item.image}" alt="${item.name}">`
    : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:64px">${item.emoji}</div>`;

  document.getElementById('modTitle').textContent = item.name;
  document.getElementById('modDesc').textContent = item.desc;
  document.getElementById('modNote').value = '';
  document.getElementById('modQty').textContent = '1';
  renderModList();
  renderModTotal();

  document.getElementById('modOverlay').classList.add('open');
  document.getElementById('modSheet').classList.add('open');
}

window.closeModModal = function() {
  document.getElementById('modOverlay').classList.remove('open');
  document.getElementById('modSheet').classList.remove('open');
};

function renderModList() {
  const html = modState.item.modifiers.map(m => {
    const current = modState.modifiers[m.id];
    if (m.type === 'toggle') {
      return `
        <div class="mod-row">
          <span class="mod-label">${m.name}</span>
          <span class="mod-pill ${current === 'in' ? 'in' : 'skip'}"
                onclick="modToggle('${m.id}','toggle')">
            ${current === 'in' ? 'In' : 'Skip'}
          </span>
        </div>`;
    } else {
      const labelExtra = m.priceAdd ? ` (+R${m.priceAdd})` : '';
      return `
        <div class="mod-row">
          <span class="mod-label">${m.name}${labelExtra}</span>
          <span class="mod-pill ${current === 'add' ? 'add' : 'off'}"
                onclick="modToggle('${m.id}','extra')">
            ${current === 'add' ? 'Added' : 'Add'}
          </span>
        </div>`;
    }
  }).join('');
  document.getElementById('modList').innerHTML = html;
}

window.modToggle = function(modId, type) {
  const cur = modState.modifiers[modId];
  if (type === 'toggle') {
    modState.modifiers[modId] = cur === 'in' ? 'skip' : 'in';
  } else {
    modState.modifiers[modId] = cur === 'add' ? 'off' : 'add';
  }
  renderModList();
  renderModTotal();
};

window.modStep = function(delta) {
  modState.qty = Math.max(1, modState.qty + delta);
  document.getElementById('modQty').textContent = modState.qty;
  renderModTotal();
};

function renderModTotal() {
  let unit = modState.item.price;
  modState.item.modifiers.forEach(m => {
    if (m.type === 'extra' && modState.modifiers[m.id] === 'add') unit += m.priceAdd || 0;
  });
  document.getElementById('modTotal').textContent = unit * modState.qty;
}

document.getElementById('modAddBtn').addEventListener('click', () => {
  modState.note = document.getElementById('modNote').value;
  addItem(modState.item, { ...modState.modifiers }, modState.note, modState.qty);
  closeModModal();
});

function formatModifiersInline(line) {
  if (!line.item.modifiers) return '';
  const parts = [];
  line.item.modifiers.forEach(m => {
    const v = line.modifiers[m.id];
    if (m.type === 'toggle' && v === 'skip') parts.push(`no ${m.name.toLowerCase()}`);
    if (m.type === 'extra'  && v === 'add')  parts.push(`+ ${m.name.toLowerCase()}`);
  });
  return parts.join(', ');
}

window.cartSetQty = setQty;

// ── Bottom sheet ─────────────────────────────────────
function openSheet() {
  resetSheetView();
  renderSheetSummary();
  document.getElementById('sheetOverlay').classList.add('open');
  document.getElementById('bottomSheet').classList.add('open');
  document.getElementById('customerName').focus();
}

function resetSheetView() {
  document.getElementById('sheetViewDetails').style.display = 'block';
  document.getElementById('sheetViewConfirm').style.display = 'none';
}

function renderSheetSummary() {
  const items = getItems();
  const total = getTotal();

  const lines = items.map(line => {
    const mods = formatModifiersInline(line);
    const noteStr = line.note ? `<div class="summary-note">— ${line.note}</div>` : '';
    return `
      <div class="summary-line">
        <div class="summary-line-top">
          <span class="summary-line-name">${line.item.name}</span>
          <span class="summary-line-price">R${line.lineTotal}</span>
        </div>
        ${mods ? `<div class="summary-mods">${mods}</div>` : ''}
        ${noteStr}
        <div class="summary-line-stepper">
          <button onclick="cartSetQty('${line.key}', ${line.qty - 1})" aria-label="Decrease">−</button>
          <span>${line.qty}</span>
          <button onclick="cartSetQty('${line.key}', ${line.qty + 1})" aria-label="Increase">+</button>
        </div>
      </div>`;
  }).join('');

  document.getElementById('sheetSummary').innerHTML =
    (items.length ? lines : '<div class="summary-empty">Cart is empty</div>') +
    `<div class="summary-total">Total: R${total}.00</div>`;
}

cartSubscribe(() => {
  if (document.getElementById('bottomSheet').classList.contains('open')) {
    renderSheetSummary();
  }
});

window.closeSheet = function() {
  document.getElementById('sheetOverlay').classList.remove('open');
  document.getElementById('bottomSheet').classList.remove('open');
};

document.getElementById('waBtn').addEventListener('click', openSheet);

document.getElementById('confirmBtn').addEventListener('click', async () => {
  const btn = document.getElementById('confirmBtn');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  try {
    const result = await submitOrder({
      items: getItems(),
      total: getTotal(),
      customerName: document.getElementById('customerName').value,
      note: document.getElementById('orderNote').value,
      pickup: window.getPickup()
    });

    saveLastOrder({
      items: getItems(),
      pickup: window.getPickup()
    });

    document.getElementById('confirmNum').textContent = result.orderRefDisplay;
    document.getElementById('confirmPickup').textContent = `Pickup ~ ${result.pickupDisplay}`;
    document.getElementById('sheetViewDetails').style.display = 'none';
    document.getElementById('sheetViewConfirm').style.display = 'block';

    window.open(result.whatsappUrl, '_blank');
  } catch (err) {
    console.error('Order failed:', err);
    alert('Could not send order. Please try calling us on 060 587 2336.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm & Send via WhatsApp';
  }
});

document.getElementById('confirmDoneBtn').addEventListener('click', () => {
  closeSheet();
});

document.getElementById('confirmNewBtn').addEventListener('click', () => {
  clearCart();
  document.getElementById('customerName').value = '';
  document.getElementById('orderNote').value = '';
  setPickup('now');
  resetSheetView();
  closeSheet();
});

// ── Order again ──────────────────────────────────────
function renderOrderAgain({ count }) {
  const btn = document.getElementById('orderAgainBtn');
  if (!btn) return;
  const last = getLastOrder();
  btn.style.display = (count === 0 && last) ? 'flex' : 'none';
}

window.recallLastOrder = function() {
  const last = getLastOrder();
  if (!last) return;
  let added = 0;
  last.lines.forEach(line => {
    const item = MENU.find(i => i.id === line.itemId);
    if (!item) return;
    addItem(item, line.modifiers || {}, line.note || '', line.qty);
    added += 1;
  });
  if (added > 0 && last.pickup) setPickup(last.pickup.kind);
  setTimeout(() => {
    if (typeof openSheet === 'function') openSheet();
    else document.getElementById('waBtn').click();
  }, 100);
};

cartSubscribe(renderOrderAgain);

// ── Pickup time ──────────────────────────────────────
const pickupState = {
  kind: 'now',
  customISO: null
};

function pickupISO() {
  const now = new Date();
  if (pickupState.kind === 'now') {
    return new Date(now.getTime() + 15 * 60 * 1000).toISOString();
  }
  if (pickupState.kind === 'plus30') {
    return new Date(now.getTime() + 30 * 60 * 1000).toISOString();
  }
  return pickupState.customISO || new Date(now.getTime() + 15 * 60 * 1000).toISOString();
}

function pickupLabel() {
  if (pickupState.kind === 'now')    return 'Pickup ~ ' + formatTime(pickupISO());
  if (pickupState.kind === 'plus30') return 'Pickup ~ ' + formatTime(pickupISO());
  return 'Pickup at ' + formatTime(pickupISO());
}

function formatTime(iso) {
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

window.setPickup = function(kind) {
  pickupState.kind = kind;
  document.querySelectorAll('.pickup-opt').forEach(b => b.classList.toggle('selected', b.dataset.kind === kind));
  document.getElementById('pickupCustom').style.display = kind === 'custom' ? 'block' : 'none';
  document.getElementById('pickupSummary').textContent = pickupLabel();
};

window.openCustomPickup = function() {
  setPickup('custom');
  const input = document.getElementById('pickupCustom');
  const d = new Date(Date.now() + 30 * 60 * 1000);
  input.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  pickupState.customISO = updateCustomISO(input.value);
  document.getElementById('pickupSummary').textContent = pickupLabel();
  input.focus();
};

function updateCustomISO(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d < new Date()) d.setDate(d.getDate() + 1);
  return d.toISOString();
}

document.getElementById('pickupCustom').addEventListener('change', e => {
  pickupState.customISO = updateCustomISO(e.target.value);
  document.getElementById('pickupSummary').textContent = pickupLabel();
});

function showPickupIfCart({ count }) {
  document.getElementById('pickupSection').style.display = count > 0 ? 'block' : 'none';
  if (count > 0 && !document.getElementById('pickupSummary').textContent) {
    document.getElementById('pickupSummary').textContent = pickupLabel();
  }
}
cartSubscribe(showPickupIfCart);

window.getPickup = function() {
  return { kind: pickupState.kind, iso_time: pickupISO() };
};

function renderReviews() {
  const headlineEl = document.getElementById('reviewsHeadline');
  if (headlineEl && REVIEWS_HEADLINE) headlineEl.textContent = REVIEWS_HEADLINE;
  const cardsEl = document.getElementById('reviewsCards');
  if (!cardsEl) return;
  cardsEl.innerHTML = REVIEWS.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-author">— ${r.author}</div>
    </div>
  `).join('');
}

// ── Boot ─────────────────────────────────────────────
updateOpenStatus();
setInterval(updateOpenStatus, 60_000);
cartSubscribe(updateCartUI);
renderTabs();
renderMenu();
renderReviews();
