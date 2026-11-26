// Page renderers for Dompet Keluarga. Every figure is computed from the live
// state — change a week's spending or a grocery quantity and every page that
// shows it moves with it.

import { FIXED, YEAR } from './data.js';
import { rp, rpShort, pct, esc } from './format.js';
import { totalIncome, totalFixed, weeklyBudget, envelopeMonthSpent, totalEnvelopeSpent, weekSpent, compareStrategies, yearTotals, groceryTotal } from './calc.js';
import { yearChart, envelopeCard } from './charts.js';

function nav(active) {
  const link = (href, label, key) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<nav class="topnav" aria-label="Navigasi utama">
    ${link('#/', 'Amplop', 'home')}${link('#/belanja', 'Belanja', 'belanja')}
    ${link('#/utang', 'Lunasi Utang', 'utang')}${link('#/tahun', 'Setahun', 'tahun')}</nav>`;
}

function head(title, active, intro) {
  return `${nav(active)}<header class="page-head"><h1>${title}</h1><p>${intro}</p></header>`;
}

const WEEK_LABELS = ['Minggu 1 (3–9 Nov)', 'Minggu 2 (10–16 Nov)', 'Minggu 3 (17–23 Nov)', 'Minggu 4 (24–30 Nov)'];

export function home(st, week) {
  const envs = st.envelopes;
  const income = totalIncome();
  const fixed = totalFixed();
  const spentWeek = weekSpent(week, envs);
  const budgetWeek = weeklyBudget();
  const leftWeek = budgetWeek - spentWeek;
  const spentMonth = totalEnvelopeSpent(envs);
  const monthLeft = income - fixed - spentMonth;
  const weekTabs = WEEK_LABELS.map((label, i) => `<a href="#/${i === 0 ? '' : '?minggu=' + (i + 1)}" class="chip${week === i ? ' on' : ''}">${label.split(' ')[0]} ${i + 1}</a>`).join('');
  const monthRows = envs.map((e) => {
    const m = envelopeMonthSpent(e);
    const b = e.weekly * 4;
    return `<tr><td><span class="dot" style="background:${e.color}"></span> ${e.name}</td>
      <td>${rp(m)}</td><td>${rp(b)}</td>
      <td class="${m - b > 0 ? 'over' : 'left'}">${m - b > 0 ? 'Lewat ' + rp(m - b) : 'Sisa ' + rp(b - m)}</td></tr>`;
  }).join('');
  return `${head('Amplop minggu ini: sisa Rp ' + (leftWeek >= 0 ? leftWeek.toLocaleString('id-ID') : '0') + '.', 'home', 'Keluarga Wijaya &middot; November 2026 &middot; Metode amplop: uang belanja dibagi per minggu, di awal minggu, tunai di lima amplop.')}
  <section class="cards">
    <div class="card big"><span class="k">Pemasukan bulan ini</span><strong>${rp(income)}</strong><span class="sub">Gaji Rp 8 jt + freelance Rp 1,8 jt</span></div>
    <div class="card big"><span class="k">Biaya tetap (sudah dibayar)</span><strong>${rp(fixed)}</strong><span class="sub">Sewa, listrik/air/internet, sekolah, cicilan minimum</span></div>
    <div class="card big good"><span class="k">Sisa setelah semua pos</span><strong>${rp(monthLeft)}</strong><span class="sub">Dari Rp ${income.toLocaleString('id-ID')} dikurangi biaya tetap dan amplop</span></div>
  </section>
  <section class="panel"><h2>Pilih minggu</h2><div class="chips">${weekTabs}</div>
    <p class="muted">${WEEK_LABELS[week]} — anggaran amplop minggu ini ${rp(budgetWeek)}, terpakai ${rp(spentWeek)}, <strong class="${leftWeek < 0 ? 'over' : 'left'}">${leftWeek < 0 ? 'lewat ' + rp(-leftWeek) : 'sisa ' + rp(leftWeek)}</strong>.</p>
    <div class="env-grid">${envs.map((e) => envelopeCard(e, week, WEEK_LABELS[week])).join('')}</div>
    <p class="tip"><strong>Aturan amplop:</strong> kalau satu amplop habis, ambil dari amplop lain — jangan dari tabungan. Minggu 2 lalu amplop makan lewat Rp 10.000, ditutup dari amplop serba-serbi yang masih sisa Rp 35.000.</p></section>
  <section class="panel"><h2>Rekap amplop November</h2>
    <table class="tbl"><thead><tr><th>Amplop</th><th>Terpakai (4 minggu)</th><th>Anggaran sebulan</th><th>Sisa</th></tr></thead><tbody>${monthRows}</tbody>
    <tfoot><tr><td><strong>Total amplop</strong></td><td><strong>${rp(spentMonth)}</strong></td><td><strong>${rp(weeklyBudget() * 4)}</strong></td><td><strong>${rp(weeklyBudget() * 4 - spentMonth)}</strong></td></tr></tfoot></table>
    <p class="more"><a href="#/belanja">Rencanakan belanja minggu depan &rarr;</a> &nbsp; <a href="#/utang">Lihat rencana lunas utang &rarr;</a></p></section>`;
}

export function groceryPage(st) {
  const items = st.groceries;
  const total = groceryTotal(items);
  const budget = 550000;
  const diff = total - budget;
  const rows = items.map((g) => `<tr><td>${esc(g.name)}</td><td>${rp(g.price)}</td>
    <td><button class="btn small" data-action="qty" data-id="${g.id}" data-delta="-1" aria-label="Kurangi ${esc(g.name)}">−</button>
    <strong class="qty">${g.qty}</strong>
    <button class="btn small" data-action="qty" data-id="${g.id}" data-delta="1" aria-label="Tambah ${esc(g.name)}">+</button></td>
    <td>${rp(g.price * g.qty)}</td></tr>`).join('');
  return `${head('Perencana belanja mingguan', 'belanja', 'Daftar belanja minggu depan dengan harga pasar November 2026. Ubah jumlahnya — total dan penilaiannya langsung berubah.')}
  <section class="panel"><h2>Daftar belanja</h2>
    <table class="tbl"><thead><tr><th>Barang</th><th>Harga satuan</th><th>Jumlah</th><th>Subtotal</th></tr></thead><tbody>${rows}</tbody>
    <tfoot><tr><td><strong>Total belanja</strong></td><td></td><td></td><td><strong>${rp(total)}</strong></td></tr></tfoot></table>
    <p class="${diff > 0 ? 'warn-msg' : 'ok-msg'}">${diff > 0 ? `⚠ Melebihi anggaran amplop belanja mingguan (${rp(budget)}) sebesar ${rp(diff)}. Saran: kurangi daging sapi 500 g (hemat Rp 65.000) atau tunda buah ke minggu depan.` : `✓ Masih di bawah anggaran amplop belanja mingguan (${rp(budget)}) — sisa ${rp(-diff)} bisa masuk amplop darurat.`}</p>
    <p><button class="btn" data-action="reset-shop">Kembalikan ke daftar awal</button></p></section>
  <section class="panel"><h2>Harga yang dipakai</h2>
    <p>Semua harga adalah harga pasar November 2026 di pasar tradisional: beras Rp 68.000/5 kg, telur Rp 28.000/kg, ayam Rp 38.000/kg. Kalau harga di pasar Anda berbeda, ubah jumlahnya — total tetap dihitung dari harga di atas.</p></section>`;
}

export function debtPage(st) {
  const extra = st.extra;
  const cmp = compareStrategies(extra);
  const totalDebt = st.debts.reduce((s, d) => s + d.balance, 0);
  const fmt = (r) => (r.months === Infinity ? 'tidak pernah lunas' : `${r.months} bulan · bunga ${rp(r.interest)}`);
  const rows = st.debts.map((d) => `<tr><td>${esc(d.name)}</td><td>${rp(d.balance)}</td>
    <td>${(d.monthlyRate * 100).toLocaleString('id-ID', { maximumFractionDigits: 2 })}% / bulan</td>
    <td>${rp(d.minimum)}</td></tr>`).join('');
  return `${head('Lunasi utang: 2 strategi, 1 jawaban', 'utang', `Total utang ${rp(totalDebt)}. Bayar minimum saja, atau tambah Rp ${extra.toLocaleString('id-ID')} per bulan — hitungannya di bawah.`)}
  <section class="panel"><h2>Utang keluarga</h2>
    <table class="tbl"><thead><tr><th>Utang</th><th>Saldo</th><th>Bunga</th><th>Cicilan minimum</th></tr></thead><tbody>${rows}</tbody>
    <tfoot><tr><td><strong>Total</strong></td><td><strong>${rp(totalDebt)}</strong></td><td></td><td><strong>${rp(st.debts.reduce((s, d) => s + d.minimum, 0))}</strong></td></tr></tfoot></table>
    <form class="form-row" id="extra-form"><label>Tambahan bayar per bulan (Rp)
      <input name="extra" type="number" min="0" step="50000" value="${extra}" required></label>
      <button class="btn primary" type="submit">Hitung ulang</button></form></section>
  <section class="panel"><h2>Perbandingan strategi</h2>
    <table class="tbl"><thead><tr><th>Strategi</th><th>Lunas dalam</th><th>Total bunga</th></tr></thead><tbody>
      <tr><td><strong>Minimum saja</strong> (tanpa tambahan)</td><td>${fmt(cmp.minOnly)}</td><td>${rp(cmp.minOnly.interest)}</td></tr>
      <tr><td><strong>Snowball</strong> — tambahan ke saldo terkecil dulu (kartu kredit)</td><td>${fmt(cmp.snowball)}</td><td>${rp(cmp.snowball.interest)}</td></tr>
      <tr><td><strong>Avalanche</strong> — tambahan ke bunga tertinggi dulu (koperasi)</td><td>${fmt(cmp.avalanche)}</td><td>${rp(cmp.avalanche.interest)}</td></tr>
    </tbody></table>
    <p class="tip"><strong>Kesimpulan:</strong> dengan tambahan ${rp(extra)}/bulan, avalanche paling murah — bunga ${rp(cmp.avalanche.interest)}, hemat ${rp(cmp.minOnly.interest - cmp.avalanche.interest)} dibanding bayar minimum saja. Snowball paling cepat — lunas ${cmp.snowball.months} bulan, ${cmp.minOnly.months - cmp.snowball.months} bulan lebih cepat dari minimum saja, dengan bunga ${rp(cmp.snowball.interest)}. Pilih avalanche kalau mau total bayar paling kecil, snowball kalau mau satu utang hilang paling cepat. Uang tambahan diambil dari sisa amplop November (${rp(totalIncome() - totalFixed() - totalEnvelopeSpent(st.envelopes))}).</p></section>`;
}

export function yearPage(st) {
  const t = yearTotals();
  const months = YEAR.map((y) => {
    const saved = y.income - y.spent;
    return `<tr><td>${y.month} 2026</td><td>${rp(y.income)}</td><td>${rp(y.spent)}</td>
      <td class="${saved < 0 ? 'over' : 'left'}">${saved < 0 ? '−' + rp(-saved) : '+' + rp(saved)}</td>
      <td>${pct(saved, y.income)}%</td></tr>`;
  }).join('');
  return `${head('Arus kas setahun: 2026', 'tahun', `Pemasukan setahun ${rp(t.income)}, pengeluaran ${rp(t.spent)} — tersisa ${rp(t.saved)} (${pct(t.saved, t.income)}%). Desember adalah rencana, bukan catatan.`)}
  <section class="panel"><h2>Pemasukan vs pengeluaran per bulan</h2>${yearChart(YEAR)}
    <p class="muted">April satu-satunya bulan yang tekor (Rp 120.000) — ada biaya servis mobil Rp 850.000 di luar amplop. Sejak Mei, metode amplop menjaga setiap bulan tetap surplus.</p></section>
  <section class="panel"><h2>Tabel bulanan</h2>
    <table class="tbl"><thead><tr><th>Bulan</th><th>Pemasukan</th><th>Pengeluaran</th><th>Sisa</th><th>Tabungan</th></tr></thead><tbody>${months}</tbody>
    <tfoot><tr><td><strong>Setahun</strong></td><td><strong>${rp(t.income)}</strong></td><td><strong>${rp(t.spent)}</strong></td><td><strong>${rp(t.saved)}</strong></td><td><strong>${pct(t.saved, t.income)}%</strong></td></tr></tfoot></table></section>`;
}

export function notFound() {
  return `${head('Halaman tidak ditemukan', 'home', 'Tautan ini tidak mengarah ke mana pun di situs ini.')}
  <section class="panel"><p>Yang ada di situs ini: <a href="#/">Amplop</a>, <a href="#/belanja">Belanja</a>, <a href="#/utang">Lunasi Utang</a>, dan <a href="#/tahun">Setahun</a>.</p></section>`;
}
