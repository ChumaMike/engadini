import { supabase } from '../supabase-config.js';

const SHOP_WHATSAPP = '27605872336';

async function getNextOrderNumber() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const { data, error } = await supabase.rpc('next_order_number', { p_date: today });
    if (error) throw error;
    return data;
  } catch (e) {
    console.warn('next_order_number RPC failed, using local fallback:', e.message);
    return localFallbackNumber(today);
  }
}

function localFallbackNumber(today) {
  const key = 'engadini.localCounter';
  const stored = JSON.parse(localStorage.getItem(key) || '{}');
  if (stored.date !== today) {
    stored.date = today;
    stored.n = 0;
  }
  stored.n += 1;
  localStorage.setItem(key, JSON.stringify(stored));
  return stored.n;
}

function modifiersInline(line) {
  if (!line.item.modifiers) return [];
  const parts = [];
  line.item.modifiers.forEach(m => {
    const v = line.modifiers[m.id];
    if (m.type === 'toggle' && v === 'skip') parts.push(`no ${m.name.toLowerCase()}`);
    if (m.type === 'extra'  && v === 'add')  parts.push(`+ ${m.name.toLowerCase()}`);
  });
  return parts;
}

function formatTime(iso) {
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

export async function submitOrder({ items, total, customerName, note, pickup }) {
  const timestamp = Date.now();
  const id = `${timestamp}`;
  const orderNum = await getNextOrderNumber();

  const order = {
    id,
    order_num: orderNum,
    customer: customerName.trim() || 'Walk-in',
    items: items.map(line => ({
      name: line.item.name,
      qty: line.qty,
      price: line.unitPrice,
      line_total: line.lineTotal,
      modifiers: modifiersInline(line),
      note: line.note || ''
    })),
    total,
    note: note.trim(),
    status: 'new',
    created_at: timestamp,
    pickup_time: pickup
  };

  try {
    const { error } = await supabase.from('orders').insert(order);
    if (error) console.warn('Supabase write failed:', error.message);
  } catch (e) {
    console.warn('Order sync unavailable:', e.message);
  }

  const lines = items.map(line => {
    const mods = modifiersInline(line);
    const subLines = mods.map(s => `   – ${s}`).join('\n');
    const noteSub = line.note ? `   – note: ${line.note}` : '';
    return `${line.qty}× ${line.item.name} — R${line.lineTotal}` +
           (subLines ? `\n${subLines}` : '') +
           (noteSub ? `\n${noteSub}` : '');
  }).join('\n');

  const pickupLine = `Pickup: ${formatTime(pickup.iso_time)}`;
  const name    = order.customer !== 'Walk-in' ? `\nName: ${order.customer}` : '';
  const noteStr = order.note ? `\nNote: ${order.note}` : '';

  const message = encodeURIComponent(
    `Hi Engadini! I'd like to order:\n\n${lines}\n\nTotal: R${total}\n${pickupLine}${name}${noteStr}\n\nOrder #${String(order.order_num).padStart(3, '0')}`
  );

  return {
    order,
    whatsappUrl: `https://wa.me/${SHOP_WHATSAPP}?text=${message}`,
    orderRefDisplay: `#${String(order.order_num).padStart(3, '0')}`,
    pickupDisplay: formatTime(pickup.iso_time)
  };
}
