import { db } from '../firebase-config.js';
import {
  ref, onValue, update
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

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
function renderCard(order, colClass) {
  const urgent = isUrgent(order.createdAt, order.status);
  const itemsHtml = order.items.map(i =>
    `<div class="order-item">
      <div class="item-qty">${i.qty}×</div>
      <div class="item-name">${i.name}</div>
     </div>`
  ).join('');

  const noteHtml = order.note
    ? `<div class="item-note">${order.note}</div>` : '';

  let actionLabel = '';
  if (order.status === 'new')    actionLabel = 'Start Making →';
  if (order.status === 'making') actionLabel = 'Mark as Ready ✓';
  if (order.status === 'done')   actionLabel = 'Collected ✓';

  return `
    <div class="order-card" data-id="${order.id}">
      <div class="order-top">
        <div class="order-num"><span>#</span>${String(order.orderNum).padStart(3,'0')}</div>
        <div class="order-time ${urgent ? 'urgent' : ''}">${timeAgo(order.createdAt)}</div>
      </div>
      <div class="order-customer">${order.customer}</div>
      <div class="order-items">${itemsHtml}${noteHtml}</div>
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
  await update(ref(db, `orders/${orderId}`), { status: next });
};

// ── Firebase listener ─────────────────────────────────
function startKitchen() {
  onValue(ref(db, 'orders'), (snapshot) => {
    const data = snapshot.val() || {};
    const orders = Object.values(data);

    const newOrders    = orders.filter(o => o.status === 'new');
    const makingOrders = orders.filter(o => o.status === 'making');
    const doneOrders   = orders.filter(o => o.status === 'done' && isTodaysOrder(o.createdAt));

    const byAge = (a, b) => a.createdAt - b.createdAt;
    newOrders.sort(byAge);
    makingOrders.sort(byAge);
    doneOrders.sort((a,b) => b.createdAt - a.createdAt);

    document.getElementById('colNew').innerHTML =
      newOrders.map(o => renderCard(o, 'col-new')).join('') || emptyState('No new orders');

    document.getElementById('colMaking').innerHTML =
      makingOrders.map(o => renderCard(o, 'col-making')).join('') || emptyState('Nothing cooking yet');

    document.getElementById('colDone').innerHTML =
      doneOrders.map(o => renderCard(o, 'col-done')).join('') || emptyState('None done yet today');

    document.getElementById('statNew').textContent    = newOrders.length;
    document.getElementById('statMaking').textContent = makingOrders.length;
    document.getElementById('statDone').textContent   = doneOrders.length;
  });
}

function emptyState(msg) {
  return `<div style="padding:20px 4px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.15)">${msg}</div>`;
}
