// State: live envelope figures and grocery quantities. Seeds from data.js,
// keeps user edits in localStorage; totals are always recomputed from the
// weekly figures, never stored separately.

import { ENVELOPES, GROCERIES, DEBTS } from './data.js';

const KEY = 'dompet-keluarga-nov2026-v1';

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.envelopes) || !Array.isArray(parsed.groceries)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function freshState() {
  return {
    envelopes: ENVELOPES.map((e) => ({ id: e.id, spent: [...e.spent] })),
    groceries: GROCERIES.map((g) => ({ id: g.id, qty: g.qty })),
    extra: 500000,
  };
}

export const state = load() || freshState();

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode: works for the session, forgets on close.
  }
}

export function resetAll() {
  Object.assign(state, freshState());
  save();
}

export function envelopes() {
  return ENVELOPES.map((e) => {
    const live = state.envelopes.find((x) => x.id === e.id);
    return { ...e, spent: live ? [...live.spent] : [...e.spent] };
  });
}

export function groceries() {
  return GROCERIES.map((g) => {
    const live = state.groceries.find((x) => x.id === g.id);
    return { ...g, qty: live ? live.qty : g.qty };
  });
}

export function setWeekSpent(envId, weekIndex, amount) {
  const env = state.envelopes.find((x) => x.id === envId);
  if (!env) return false;
  env.spent[weekIndex] = Math.max(0, Math.round(amount) || 0);
  save();
  return true;
}

export function bumpQty(groceryId, delta) {
  const g = state.groceries.find((x) => x.id === groceryId);
  if (!g) return false;
  g.qty = Math.max(0, Math.min(20, g.qty + delta));
  save();
  return true;
}

export function setExtra(amount) {
  state.extra = Math.max(0, Math.round(amount) || 0);
  save();
}

export function debts() {
  return DEBTS.map((d) => ({ ...d }));
}
