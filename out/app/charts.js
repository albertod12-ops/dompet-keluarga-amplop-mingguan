// Charts: envelope fill bars and the 12-month cash-flow chart, plain HTML/CSS.

import { rp, rpShort } from './format.js';

// A vertical bar pair: income (teal) vs spending (terracotta) for one month.
export function yearChart(year) {
  const max = Math.max(...year.flatMap((y) => [y.income, y.spent]));
  const cols = year
    .map(
      (y) => `<div class="ycol">
        <div class="ybars">
          <span class="ybar in" style="height:${Math.round((y.income / max) * 100)}%" title="Pemasukan ${y.month}"></span>
          <span class="ybar out" style="height:${Math.round((y.spent / max) * 100)}%" title="Pengeluaran ${y.month}"></span>
        </div>
        <span class="ymonth">${y.month}</span>
        <span class="yfig">${y.spent > y.income ? '−' : '+'}${rpShort(Math.abs(y.income - y.spent))}</span>
      </div>`,
    )
    .join('');
  return `<div class="ychart">${cols}</div>
    <p class="legend"><span class="sw in"></span> Pemasukan &nbsp; <span class="sw out"></span> Pengeluaran &nbsp;·&nbsp; angka di bawah = sisa (+) / tekor (−) bulan itu</p>`;
}

// One envelope card: fill bar of this week's spending against the weekly budget.
export function envelopeCard(env, weekIndex, weekLabel) {
  const spent = env.spent[weekIndex] || 0;
  const left = env.weekly - spent;
  const used = env.weekly > 0 ? Math.min(100, Math.round((spent / env.weekly) * 100)) : 0;
  const over = left < 0;
  return `<article class="env-card">
    <h3><span class="dot" style="background:${env.color}"></span> ${env.name}</h3>
    <p class="env-week">${weekLabel}</p>
    <div class="env-bar"><span style="width:${used}%;background:${over ? '#b0485a' : env.color}"></span></div>
    <p class="env-nums"><strong>${rp(spent)}</strong> dari ${rp(env.weekly)} &middot; ${used}%</p>
    <p class="${over ? 'over' : 'left'}">${over ? 'Lewat ' + rp(-left) + ' — ambil dari amplop lain' : 'Sisa ' + rp(left)}</p>
    <label class="env-edit">Ubah pengeluaran minggu ini (Rp)
      <input type="number" min="0" step="10000" value="${spent}" data-env="${env.id}" data-week="${weekIndex}">
    </label>
  </article>`;
}
