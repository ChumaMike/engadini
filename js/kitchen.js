import { supabase } from '../supabase-config.js';

const KITCHEN_PIN = '1234';

// ── PIN gate ─────────────────────────────────────────
let pinBuffer = '';

window.pinPress = function(key) {
  if (key === 'back') {
    pinBuffer = pinBuffer.slice(0, -1);
  } else if (key === 'enter') {
    if (pinBuffer === KITCHEN_PIN) {
      sessionStorage.setItem('kitchen_auth', '1');
      document.getElementById('pinOverlay').classList.add('hidden');
      startKitchen();
    } else {
      document.getElementById('pinError').textContent = 'Wrong PIN — try again';
      pinBuffer = '';
      setTimeout(() => { document.getElementById('pinError').textContent = ''; }, 2000);
    }
  } else if (pinBuffer.length < 4) {
    pinBuffer += key;
  }
  renderDots();
};

function renderDots() {
  document.querySelectorAll('.pin-dots span').forEach((dot, i) => {
    dot.classList.toggle('filled', i < pinBuffer.length);
  });
}

// Check session on load
if (sessionStorage.getItem('kitchen_auth') === '1') {
  document.getElementById('pinOverlay').classList.add('hidden');
  startKitchen();
}

// ── Clock ────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  document.getElementById('topbarTime').textContent = `${h}:${m}`;
}
updateClock();
setInterval(updateClock, 10_000);

// ── Helpers ───────────────────────────────────────────
function timeAgo(timestamp) {
  const mins = Math.floor((Date.now() - timestamp) / 60000);
  if (mins < 1) return 'Just now';
  if (mins === 1) return '1 min ago';
  return `${mins} min ago`;
}

function isUrgent(timestamp, status) {
  const mins = Math.floor((Date.now() - timestamp) / 60000);
  return status === 'new' && mins >= 5;
}

function isTodaysOrder(timestamp) {
  const orderDate = new Date(timestamp).toDateString();
  const today = new Date().toDateString();
  return orderDate === today;
}

// ── Render ────────────────────────────────────────────
function formatPickup(pickup) {
  if (!pickup) return null;
  if (pickup.kind === 'now')    return 'Pickup ~ ' + pickupClock(pickup.iso_time);
  if (pickup.kind === 'plus30') return 'Pickup ~ ' + pickupClock(pickup.iso_time);
  if (pickup.kind === 'custom') return 'Pickup at ' + pickupClock(pickup.iso_time);
  return null;
}

function pickupClock(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

function renderCard(order) {
  const urgent = isUrgent(order.created_at, order.status);

  const itemsHtml = order.items.map(i => {
    const mods = Array.isArray(i.modifiers) ? i.modifiers : [];
    const noteRow = i.note ? `<div class="item-note">${i.note}</div>` : '';
    const modsRow = mods.length
      ? `<div class="item-mods">${mods.map(m => {
          const cls = m.startsWith('+ ') ? 'add' : (m.startsWith('no ') ? 'skip' : '');
          return `<span class="item-mod ${cls}">${m}</span>`;
        }).join('')}</div>`
      : '';
    return `
      <div class="order-item">
        <div class="item-qty">${i.qty}×</div>
        <div class="item-name">${i.name}</div>
      </div>
      ${modsRow}
      ${noteRow}`;
  }).join('');

  const orderNoteHtml = order.note
    ? `<div class="item-note" style="padding-left:0">${order.note}</div>` : '';

  const pickupBadge = order.pickup_time
    ? `<div class="order-pickup">${formatPickup(order.pickup_time)}</div>`
    : '';

  let actionLabel = '';
  if (order.status === 'new')    actionLabel = 'Start Making →';
  if (order.status === 'making') actionLabel = 'Mark as Ready ✓';
  if (order.status === 'done')   actionLabel = 'Collected ✓';

  return `
    <div class="order-card" data-id="${order.id}">
      <div class="order-top">
        <div class="order-num"><span>#</span>${String(order.order_num).padStart(3,'0')}</div>
        <div class="order-time ${urgent ? 'urgent' : ''}">${timeAgo(order.created_at)}</div>
      </div>
      <div class="order-customer">${order.customer}</div>
      ${pickupBadge}
      <div class="order-items">${itemsHtml}${orderNoteHtml}</div>
      <div class="order-total">Total: <strong>R${order.total}</strong></div>
      <button class="action-btn" onclick="advanceOrder('${order.id}', '${order.status}')">
        ${actionLabel}
      </button>
    </div>
  `;
}

// ── Advance order status ──────────────────────────────
window.advanceOrder = async function(orderId, currentStatus) {
  const next = currentStatus === 'new' ? 'making' : 'done';
  const { error } = await supabase
    .from('orders')
    .update({ status: next })
    .eq('id', orderId);
  if (error) console.error('Status update failed:', error.message);
};

// ── Render all orders ─────────────────────────────────
function renderOrders(orders) {
  const byAge = (a, b) => a.created_at - b.created_at;

  const newOrders    = orders.filter(o => o.status === 'new').sort(byAge);
  const makingOrders = orders.filter(o => o.status === 'making').sort(byAge);
  const doneOrders   = orders
    .filter(o => o.status === 'done' && isTodaysOrder(o.created_at))
    .sort((a, b) => b.created_at - a.created_at);

  document.getElementById('colNew').innerHTML =
    newOrders.map(renderCard).join('') || emptyState('No new orders');
  document.getElementById('colMaking').innerHTML =
    makingOrders.map(renderCard).join('') || emptyState('Nothing cooking yet');
  document.getElementById('colDone').innerHTML =
    doneOrders.map(renderCard).join('') || emptyState('None done yet today');

  document.getElementById('statNew').textContent    = newOrders.length;
  document.getElementById('statMaking').textContent = makingOrders.length;
  document.getElementById('statDone').textContent   = doneOrders.length;
}

// ── Fetch all orders then subscribe to changes ────────
async function startKitchen() {
  // Initial load
  const { data, error } = await supabase.from('orders').select('*');
  if (error) {
    console.error('Failed to load orders:', error.message);
  } else {
    renderOrders(data || []);
  }

  // Real-time: re-fetch on any change to the orders table
  supabase.channel('orders-realtime')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'orders' },
      async () => {
        const { data: fresh } = await supabase.from('orders').select('*');
        renderOrders(fresh || []);
      }
    )
    .subscribe();
}

function emptyState(msg) {
  return `<div style="padding:20px 4px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.15)">${msg}</div>`;
}
