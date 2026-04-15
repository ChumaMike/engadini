import { db } from '../firebase-config.js';
import {
  ref, set, runTransaction
} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

const SHOP_WHATSAPP = '27605872336';

// Get or create today's order counter and return the next number
async function getNextOrderNumber() {
  const today = new Date().toISOString().slice(0, 10); // "2026-04-15"
  const counterRef = ref(db, `meta/orderCounter/${today}`);

  let nextNum = 1;
  await runTransaction(counterRef, (current) => {
    nextNum = (current || 0) + 1;
    return nextNum;
  });
  return nextNum;
}

export async function submitOrder({ items, total, customerName, note }) {
  const timestamp = Date.now();
  const id = `${timestamp}`;

  const order = {
    id,
    orderNum: 1,
    customer: customerName.trim() || 'Walk-in',
    items: items.map(e => ({
      name: e.item.name,
      qty: e.qty,
      price: e.item.price
    })),
    total,
    note: note.trim(),
    status: 'new',
    createdAt: timestamp
  };

  // Write to Firebase (best-effort — WhatsApp still opens if this fails)
  try {
    const orderNum = await getNextOrderNumber();
    order.orderNum = orderNum;
    await set(ref(db, `orders/${id}`), order);
  } catch (e) {
    console.warn('Firebase write failed (kitchen sync unavailable):', e.message);
  }

  // Build WhatsApp message
  const lines = items.map(e =>
    `${e.qty}× ${e.item.name} — R${e.item.price * e.qty}`
  ).join('\n');

  const name = order.customer !== 'Walk-in' ? `\nName: ${order.customer}` : '';
  const noteStr = order.note ? `\nNote: ${order.note}` : '';

  const message = encodeURIComponent(
    `Hi Engadini! I'd like to order:\n\n${lines}\n\nTotal: R${total}${name}${noteStr}\n\nOrder #${String(orderNum).padStart(3, '0')}`
  );

  return { order, whatsappUrl: `https://wa.me/${SHOP_WHATSAPP}?text=${message}` };
}
