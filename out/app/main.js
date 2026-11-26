// Router and wiring: hash routes, week selector, envelope edits, grocery
// steppers, debt extra-payment form. window.__shotReady marks render done
// for screenshot scripts.

import { state, save, envelopes, groceries, debts, setWeekSpent, bumpQty, setExtra, resetAll } from './store.js';
import { home, groceryPage, debtPage, yearPage, notFound } from './views.js';

const app = document.getElementById('app');

function viewModel() {
  return { envelopes: envelopes(), groceries: groceries(), debts: debts(), extra: state.extra };
}

function route() {
  const hash = location.hash || '#/';
  const [path, query] = hash.slice(1).split('?');
  const params = new URLSearchParams(query || '');
  const week = params.has('minggu')
    ? Math.min(3, Math.max(0, (Number(params.get('minggu')) || 1) - 1))
    : 3; // No param: show the current week (Minggu 4).
  return { path: path || '/', week };
}

function render() {
  window.__shotReady = false;
  const { path, week } = route();
  const vm = viewModel();
  let html;
  if (path === '/') { document.title = 'Dompet Keluarga — Amplop Mingguan'; html = home(vm, week); }
  else if (path === '/belanja') { document.title = 'Perencana Belanja | Dompet Keluarga'; html = groceryPage(vm); }
  else if (path === '/utang') { document.title = 'Lunasi Utang | Dompet Keluarga'; html = debtPage(vm); }
  else if (path === '/tahun') { document.title = 'Arus Kas Setahun | Dompet Keluarga'; html = yearPage(vm); }
  else { document.title = 'Tidak ditemukan | Dompet Keluarga'; html = notFound(); }
  app.innerHTML = html;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

app.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === 'extra-form') {
    const amount = Math.round(Number(new FormData(form).get('extra')));
    if (amount >= 0) {
      setExtra(amount);
      render();
    }
  }
});

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  if (action === 'qty') {
    if (bumpQty(btn.getAttribute('data-id'), Number(btn.getAttribute('data-delta')))) render();
  } else if (action === 'reset-shop') {
    resetAll();
    render();
  }
});

app.addEventListener('input', (e) => {
  const el = e.target;
  if (el.hasAttribute('data-env')) {
    setWeekSpent(el.getAttribute('data-env'), Number(el.getAttribute('data-week')), Number(el.value));
    render();
    const again = document.querySelector(`[data-env="${el.getAttribute('data-env')}"]`);
    if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
  }
});

window.addEventListener('hashchange', render);
render();
