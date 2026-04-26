import { supabase } from '../supabase-config.js';

const SHOP_WHATSAPP = '27605872336';

async function getNextOrderNumber() {
  const today = new Date().toISOString().slice(0, 10); // "2026-04-15"
  const { data, error } = await supabase.rpc('next_order_number', { p_date: today });
  if (error) throw error;
  return data;
}

export async function submitOrder({ items, total, customerName, note }) {
  const timestamp = Date.now();
  const id = `${timestamp}`;

  const order = {
    id,
    order_num: 1,
    customer: customerName.trim() || 'Walk-in',
    items: items.map(e => ({
      name: e.item.name,
      qty:  e.qty,
      price: e.item.price
    })),
    total,
    note: note.trim(),
    status: 'new',
    created_at: timestamp
  };

  // Write to Supabase (best-effort — WhatsApp still opens if this fails)
  try {
    const orderNum = await getNextOrderNumber();
    order.order_num = orderNum;
    const { error } = await supabase.from('orders').insert(order);
    if (error) console.warn('Supabase write failed:', error.message);
  } catch (e) {
    console.warn('Order sync unavailable:', e.message);
  }

  // Build WhatsApp message
  const lines = items.map(e =>
    `${e.qty}× ${e.item.name} — R${e.item.price * e.qty}`
  ).join('\n');

  const name    = order.customer !== 'Walk-in' ? `\nName: ${order.customer}` : '';
  const noteStr = order.note ? `\nNote: ${order.note}` : '';

  const message = encodeURIComponent(
    `Hi Engadini! I'd like to order:\n\n${lines}\n\nTotal: R${total}${name}${noteStr}\n\nOrder #${String(order.order_num).padStart(3, '0')}`
  );

  return { order, whatsappUrl: `https://wa.me/${SHOP_WHATSAPP}?text=${message}` };
}
