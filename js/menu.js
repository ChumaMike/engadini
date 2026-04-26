// Menu data — single source of truth.
// image: path relative to /assets/food/. Set to null to show emoji fallback.
export const MENU = [
  // ── Kotas ──────────────────────────────────────────
  {
    id: 'kota-basic',
    category: 'kotas',
    name: 'Kota Basic',
    desc: 'Quarter bread, chips, polony, atchar',
    price: 16,
    image: 'kota-1.jpg',
    emoji: '🍞',
    featured: true,
    modifiers: [
      { id: 'atchar', name: 'Atchar',         type: 'toggle', defaultOn: true },
      { id: 'chilli', name: 'Extra chilli',   type: 'extra',  priceAdd: 0 },
      { id: 'cheese', name: 'Add cheese',     type: 'extra',  priceAdd: 5 }
    ]
  },
  {
    id: 'kota-russian',
    category: 'kotas',
    name: 'Kota Russian',
    desc: 'Quarter bread, chips, russian sausage, atchar',
    price: 20,
    image: 'kota-2.jpg',
    emoji: '🥪',
    featured: true,
    modifiers: [
      { id: 'russian', name: 'Russian',       type: 'toggle', defaultOn: true },
      { id: 'atchar',  name: 'Atchar',        type: 'toggle', defaultOn: true },
      { id: 'cheese',  name: 'Add cheese',    type: 'extra',  priceAdd: 5 }
    ]
  },
  {
    id: 'kota-special',
    category: 'kotas',
    name: 'Kota Special',
    desc: 'Quarter bread, chips, polony, egg, cheese, atchar',
    price: 25,
    image: 'kota-3.jpg',
    emoji: '🥖',
    featured: true,
    modifiers: [
      { id: 'polony', name: 'Polony',         type: 'toggle', defaultOn: true },
      { id: 'egg',    name: 'Fried egg',      type: 'toggle', defaultOn: true },
      { id: 'cheese', name: 'Cheese',         type: 'toggle', defaultOn: true },
      { id: 'atchar', name: 'Atchar',         type: 'toggle', defaultOn: true },
      { id: 'extra-cheese', name: 'Extra cheese', type: 'extra', priceAdd: 5 }
    ]
  },
  {
    id: 'kota-deluxe',
    category: 'kotas',
    name: 'Kota Deluxe',
    desc: 'Quarter bread, chips, beef patty, cheese, fried egg, sauce',
    price: 33,
    image: 'kota-4.jpg',
    emoji: '🌯',
    featured: true,
    modifiers: [
      { id: 'patty',  name: 'Beef patty',     type: 'toggle', defaultOn: true },
      { id: 'cheese', name: 'Cheese',         type: 'toggle', defaultOn: true },
      { id: 'egg',    name: 'Fried egg',      type: 'toggle', defaultOn: true },
      { id: 'sauce',  name: 'Sauce',          type: 'toggle', defaultOn: true },
      { id: 'bacon',  name: 'Add bacon',      type: 'extra',  priceAdd: 8 }
    ]
  },
  // ── Magwinya ────────────────────────────────────────
  { id: 'magwinya-1', category: 'magwinya', name: 'Magwinya × 1', desc: 'Golden fried fatcake, fresh daily', price: 2, image: null, emoji: '🫓', featured: false },
  { id: 'magwinya-3', category: 'magwinya', name: 'Magwinya × 3', desc: 'Three golden fatcakes',           price: 5, image: null, emoji: '🫓', featured: false },
  { id: 'magwinya-6', category: 'magwinya', name: 'Magwinya × 6', desc: 'Six golden fatcakes',             price: 8, image: null, emoji: '🫓', featured: false },
  // ── Chips ───────────────────────────────────────────
  { id: 'chips-small',  category: 'chips', name: 'Chips Small',  desc: 'Crispy, salted, hot out the fryer', price: 7,  image: null, emoji: '🍟', featured: false },
  { id: 'chips-medium', category: 'chips', name: 'Chips Medium', desc: 'Crispy, salted, hot out the fryer', price: 10, image: null, emoji: '🍟', featured: false },
  { id: 'chips-large',  category: 'chips', name: 'Chips Large',  desc: 'Crispy, salted, hot out the fryer', price: 15, image: null, emoji: '🍟', featured: false },
  // ── Drinks ──────────────────────────────────────────
  { id: 'cold-drink',   category: 'drinks', name: 'Cold Drink',   desc: '330ml can — Coke, Sprite, Fanta', price: 15, image: null, emoji: '🥤', featured: false },
  { id: 'energy-drink', category: 'drinks', name: 'Energy Drink', desc: '500ml can',                       price: 20, image: null, emoji: '⚡', featured: false }
];

export const CATEGORIES = [
  { id: 'kotas',    label: 'Kotas' },
  { id: 'magwinya', label: 'Magwinya' },
  { id: 'chips',    label: 'Chips' },
  { id: 'drinks',   label: 'Drinks' }
];

export function getByCategory(categoryId) {
  return MENU.filter(item => item.category === categoryId);
}

export function getById(id) {
  return MENU.find(item => item.id === id);
}
