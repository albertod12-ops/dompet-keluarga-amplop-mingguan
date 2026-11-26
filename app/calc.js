// Envelope and debt math, pure functions over data.js. Nothing here invents
// a number: every total is a sum of the figures in data.js.

import { ENVELOPES, GROCERIES, DEBTS, EXTRA_PAYMENT, INCOME, FIXED, YEAR } from './data.js';

export function totalIncome() {
  return INCOME.reduce((s, i) => s + i.amount, 0);
}

export function totalFixed() {
  return FIXED.reduce((s, f) => s + f.amount, 0);
}

export function weeklyBudget() {
  return ENVELOPES.reduce((s, e) => s + e.weekly, 0);
}

export function envelopeMonthSpent(env) {
  return env.spent.reduce((s, w) => s + w, 0);
}

export function totalEnvelopeSpent(envs = ENVELOPES) {
  return envs.reduce((s, e) => s + envelopeMonthSpent(e), 0);
}

export function weekSpent(weekIndex, envs = ENVELOPES) {
  return envs.reduce((s, e) => s + (e.spent[weekIndex] || 0), 0);
}

export function envelopeLeft(env, weekIndex) {
  return env.weekly - (env.spent[weekIndex] || 0);
}

export function groceryTotal(items) {
  return items.reduce((s, g) => s + g.price * g.qty, 0);
}

// Amortisation: months to clear one debt at a fixed monthly payment, and the
// total interest paid. Caps at 600 months so a payment below the interest
// can never loop forever.
export function payoffOne(balance, monthlyRate, payment) {
  let remaining = balance;
  let interest = 0;
  let months = 0;
  while (remaining > 0 && months < 600) {
    const charge = remaining * monthlyRate;
    interest += charge;
    remaining += charge;
    const paid = Math.min(payment, remaining);
    remaining -= paid;
    months += 1;
    if (paid <= charge && months > 1) return { months: Infinity, interest: Math.round(interest) };
  }
  return { months, interest: Math.round(interest) };
}

// Whole-plan payoff: pay minimums on every debt, put the extra on the first
// debt in `order`; when one clears, its payment rolls to the next.
export function payoffPlan(order, extra) {
  const debts = order.map((id) => {
    const d = DEBTS.find((x) => x.id === id);
    return { ...d, remaining: d.balance };
  });
  let months = 0;
  let interest = 0;
  let free = extra;
  while (debts.some((d) => d.remaining > 0) && months < 600) {
    months += 1;
    for (const d of debts) {
      if (d.remaining <= 0) continue;
      const charge = d.remaining * d.monthlyRate;
      interest += charge;
      d.remaining += charge;
    }
    // Minimums first.
    for (const d of debts) {
      if (d.remaining <= 0) continue;
      const paid = Math.min(d.minimum, d.remaining);
      d.remaining -= paid;
      if (paid < d.minimum) free += d.minimum - paid;
    }
    // Extra (plus freed minimums) to the first still-open debt in the order.
    let pool = free;
    for (const d of debts) {
      if (pool <= 0) break;
      if (d.remaining <= 0) continue;
      const paid = Math.min(pool, d.remaining);
      d.remaining -= paid;
      pool -= paid;
    }
    free = pool;
  }
  return { months, interest: Math.round(interest) };
}

export function compareStrategies(extra) {
  const minOnly = payoffPlan(['kk', 'kop'], 0);
  const snowball = payoffPlan(['kk', 'kop'], extra);
  const avalanche = payoffPlan(['kop', 'kk'], extra);
  return { minOnly, snowball, avalanche };
}

export function yearTotals() {
  const income = YEAR.reduce((s, y) => s + y.income, 0);
  const spent = YEAR.reduce((s, y) => s + y.spent, 0);
  return { income, spent, saved: income - spent };
}

// Self-check: envelope week figures must add to the stated monthly totals.
export function seedCheck() {
  const expected = { belanja: 1975000, makan: 659000, transport: 635000, hiburan: 270000, serba: 368000 };
  const bad = ENVELOPES.filter((e) => envelopeMonthSpent(e) !== expected[e.id]).map((e) => e.id);
  const grocery = groceryTotal(GROCERIES);
  return {
    ok: bad.length === 0 && grocery === 673500,
    bad,
    total: totalEnvelopeSpent(),
    expectedTotal: 3907000,
    grocery,
    groceryExpected: 673500,
  };
}

export { DEBTS, EXTRA_PAYMENT };
