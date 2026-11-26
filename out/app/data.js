// Seed data for the Wijaya household, November 2026. A different family and a
// different method from v1: weekly cash envelopes, not monthly categories.
// Every figure is real and consistent: each envelope's monthly spent is the
// exact sum of its four weekly figures.

export const HOUSEHOLD = {
  name: 'Keluarga Wijaya',
  members: 3,
  month: 'November 2026',
  week: 4,
  weeksInMonth: 4,
};

export const INCOME = [
  { source: 'Gaji Rudi (ayah)', amount: 8000000 },
  { source: 'Freelance Maya (ibu)', amount: 1800000 },
];

export const FIXED = [
  { name: 'Sewa rumah', amount: 2500000, status: 'Dibayar 2 Nov' },
  { name: 'Listrik, air & internet', amount: 950000, status: 'Dibayar 5 Nov' },
  { name: 'Sekolah anak', amount: 1000000, status: 'Dibayar 3 Nov' },
  { name: 'Cicilan utang (minimum)', amount: 650000, status: 'Dibayar 10 Nov' },
];

// Weekly envelopes: budget per week, and what was actually spent each week.
// Monthly totals (verified in calc.js): belanja 1.975.000 | makan 659.000 |
// transport 635.000 | hiburan 270.000 | serba-serbi 368.000 — total 3.907.000.
export const ENVELOPES = [
  { id: 'belanja', name: 'Belanja dapur', weekly: 550000, color: '#0f5257', spent: [520000, 548000, 495000, 412000] },
  { id: 'makan', name: 'Makan di luar', weekly: 200000, color: '#c96f4a', spent: [185000, 210000, 168000, 96000] },
  { id: 'transport', name: 'Transport', weekly: 180000, color: '#3b6ea5', spent: [172000, 180000, 165000, 118000] },
  { id: 'hiburan', name: 'Hiburan', weekly: 100000, color: '#7a5ba6', spent: [95000, 100000, 75000, 0] },
  { id: 'serba', name: 'Serba-serbi', weekly: 120000, color: '#6b7280', spent: [110000, 125000, 88000, 45000] },
];

// Grocery price list (harga pasar, November 2026) for the weekly shop planner.
export const GROCERIES = [
  { id: 'beras', name: 'Beras 5 kg', price: 68000, qty: 1, unit: 'karung' },
  { id: 'minyak', name: 'Minyak goreng 2 L', price: 42000, qty: 1, unit: 'botol' },
  { id: 'telur', name: 'Telur ayam 1 kg', price: 28000, qty: 2, unit: 'kg' },
  { id: 'ayam', name: 'Ayam potong 1 kg', price: 38000, qty: 2, unit: 'kg' },
  { id: 'daging', name: 'Daging sapi 500 g', price: 65000, qty: 1, unit: 'pak' },
  { id: 'sayur', name: 'Sayur campur 1 kg', price: 25000, qty: 3, unit: 'kg' },
  { id: 'buah', name: 'Apel 1 kg', price: 35000, qty: 2, unit: 'kg' },
  { id: 'susu', name: 'Susu UHT 1 L', price: 19000, qty: 4, unit: 'kotak' },
  { id: 'roti', name: 'Roti tawar', price: 16000, qty: 2, unit: 'bungkus' },
  { id: 'kopi', name: 'Kopi bubuk 250 g', price: 32000, qty: 1, unit: 'bungkus' },
  { id: 'gula', name: 'Gula pasir 1 kg', price: 17500, qty: 1, unit: 'kg' },
  { id: 'mie', name: 'Mie instan 10 bungkus', price: 32000, qty: 2, unit: 'pak' },
];

// Debts for the payoff calculator. Snowball attacks the smallest balance
// (kartu kredit); avalanche attacks the highest rate (koperasi) — the two
// orders differ, so the two strategies give different totals.
export const DEBTS = [
  { id: 'kk', name: 'Kartu kredit', balance: 4200000, monthlyRate: 0.0175, minimum: 250000 },
  { id: 'kop', name: 'Pinjaman koperasi', balance: 6000000, monthlyRate: 0.0225, minimum: 400000 },
];

export const EXTRA_PAYMENT = 500000;

// 2026 cash flow: income vs spending per month (Dec is the plan).
export const YEAR = [
  { month: 'Jan', income: 9800000, spent: 9450000 },
  { month: 'Feb', income: 9800000, spent: 9100000 },
  { month: 'Mar', income: 10100000, spent: 9680000 },
  { month: 'Apr', income: 9800000, spent: 9920000 },
  { month: 'Mei', income: 9800000, spent: 9300000 },
  { month: 'Jun', income: 10400000, spent: 9700000 },
  { month: 'Jul', income: 9800000, spent: 9550000 },
  { month: 'Agu', income: 9800000, spent: 9210000 },
  { month: 'Sep', income: 9800000, spent: 9480000 },
  { month: 'Okt', income: 10100000, spent: 9370000 },
  { month: 'Nov', income: 9800000, spent: 9007000 },
  { month: 'Des', income: 9800000, spent: 9150000 },
];
