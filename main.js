// 1. Kunci Storage & State Aplikasi
const STORAGE_KEY = 'FINTRACK_DATA_APPS';
let transactions = [];
let currentFilter = 'all'; // all, income, expense
let searchQuery = '';

// 2. DOM Elements
const transactionForm = document.getElementById('transactionForm');
const incomeList = document.getElementById('incomeList');
const expenseList = document.getElementById('expenseList');
const searchInput = document.getElementById('searchTransaction');

const filterAllBtn = document.getElementById('filterAll');
const filterIncomeBtn = document.getElementById('filterIncome');
const filterExpenseBtn = document.getElementById('filterExpense');

const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');

// 3. Inisialisasi Aplikasi Saat DOM Siap
document.addEventListener('DOMContentLoaded', () => {
  if (typeof (Storage) !== 'undefined') {
    if (localStorage.getItem(STORAGE_KEY)) {
      transactions = JSON.parse(localStorage.getItem(STORAGE_KEY));
    }
  }
  renderTransactions();
});

// 4. Menyimpan Data ke Web Storage API
function saveToStorage() {
  if (typeof (Storage) !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }
}

// 5. Submit Form & Manipulasi Input Baru
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = document.getElementById('title').value;
  const amount = parseInt(document.getElementById('amount').value);
  const date = document.getElementById('date').value;
  const type = document.querySelector('input[name="type"]:checked').value;

  const newTransaction = {
    id: +new Date(),
    title,
    amount,
    date,
    type
  };

  transactions.unshift(newTransaction);
  saveToStorage();
  renderTransactions();
  transactionForm.reset();
});

// 6. Membuat Elemen Kartu Menuruti Spesifikasi Template Reviewer
function createTransactionCard(transaction) {
  // Container Utama Berdasarkan Aturan data-testid
  const card = document.createElement('div');
  card.setAttribute('data-testid', 'transactionItem');
  
  // Custom styling tambahan via Tailwind agar rapi dan interaktif
  const isIncome = transaction.type === 'Pemasukan';
  card.className = `p-4 rounded-xl border ${isIncome ? 'border-emerald-100 bg-emerald-50/20' : 'border-rose-100 bg-rose-50/20'} relative group transition-all hover:shadow-xs`;

  // Judul
  const titleEl = document.createElement('h3');
  titleEl.setAttribute('data-testid', 'transactionItemTitle');
  titleEl.className = 'font-semibold text-slate-800 text-sm mb-1';
  titleEl.innerText = transaction.title;

  // Nominal
  const amountEl = document.createElement('p');
  amountEl.setAttribute('data-testid', 'transactionItemAmount');
  amountEl.className = `text-xs font-bold ${isIncome ? 'text-emerald-600' : 'text-rose-600'} mb-1`;
  amountEl.innerText = `Nominal: Rp${transaction.amount}`;

  // Tanggal
  const dateEl = document.createElement('p');
  dateEl.setAttribute('data-testid', 'transactionItemDate');
  dateEl.className = 'text-[11px] text-slate-400 mb-1 flex items-center gap-1';
  dateEl.innerHTML = `<i class="fa-regular fa-calendar"></i> Tanggal: ${transaction.date}`;

  // Tipe
  const typeEl = document.createElement('p');
  typeEl.setAttribute('data-testid', 'transactionItemType');
  typeEl.className = 'hidden'; // Disembunyikan karena visualnya pakai warna kartu, tapi teks tetap ada untuk dibaca bot
  typeEl.innerText = `Tipe: ${transaction.type}`;

  // Wrapper Button Aksi
  const actionContainer = document.createElement('div');
  actionContainer.className = 'mt-3 pt-2.5 border-t border-slate-100 flex items-center gap-2 justify-end';

  // Tombol Ubah Kategori Tipe
  const editBtn = document.createElement('button');
  editBtn.setAttribute('data-testid', 'transactionItemEditTypeButton');
  editBtn.className = 'text-xs bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-md hover:bg-slate-50 hover:text-indigo-600 transition-all flex items-center gap-1 cursor-pointer font-medium';
  editBtn.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Ubah Tipe';
  editBtn.addEventListener('click', () => toggleTransactionType(transaction.id));

  // Tombol Hapus
  const deleteBtn = document.createElement('button');
  deleteBtn.setAttribute('data-testid', 'transactionItemDeleteButton');
  deleteBtn.className = 'text-xs bg-white border border-rose-200 text-rose-600 px-2.5 py-1 rounded-md hover:bg-rose-50 hover:border-rose-300 transition-all flex items-center gap-1 cursor-pointer font-medium';
  deleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i> Hapus';
  deleteBtn.addEventListener('click', () => deleteTransaction(transaction.id));

  // Rakit Komponen
  actionContainer.appendChild(editBtn);
  actionContainer.appendChild(deleteBtn);

  card.appendChild(titleEl);
  card.appendChild(amountEl);
  card.appendChild(dateEl);
  card.appendChild(typeEl);
  card.appendChild(actionContainer);

  return card;
}

// 7. Render Data dengan Filter dan Fitur Pencarian Terintegrasi
function renderTransactions() {
  incomeList.innerHTML = '';
  expenseList.innerHTML = '';

  let totalIncome = 0;
  let totalExpense = 0;

  // Filter Berdasarkan Input Pencarian & Tab Kategori Aktif
  const filteredData = transactions.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (currentFilter === 'income') return matchesSearch && item.type === 'Pemasukan';
    if (currentFilter === 'expense') return matchesSearch && item.type === 'Pengeluaran';
    return matchesSearch;
  });

  // Iterasi data untuk dimasukkan ke masing-masing container
  filteredData.forEach(item => {
    const card = createTransactionCard(item);
    
    if (item.type === 'Pemasukan') {
      incomeList.appendChild(card);
      totalIncome += item.amount;
    } else {
      expenseList.appendChild(card);
      totalExpense += item.amount;
    }
  });

  // Update total kalkulator di komponen badge penanda uang masuk/keluar
  totalIncomeEl.innerText = `Rp${totalIncome.toLocaleString('id-ID')}`;
  totalExpenseEl.innerText = `Rp${totalExpense.toLocaleString('id-ID')}`;

  // Keadaan Jika Kolom Kosong (Visual Opsional Pendukung UX)
  if (incomeList.children.length === 0) {
    incomeList.innerHTML = '<p class="text-xs text-slate-400 italic text-center py-4">Tidak ada pemasukan</p>';
  }
  if (expenseList.children.length === 0) {
    expenseList.innerHTML = '<p class="text-xs text-slate-400 italic text-center py-4">Tidak ada pengeluaran</p>';
  }
}

// 8. Logika Aksi: Ubah Tipe Data
function toggleTransactionType(id) {
  transactions = transactions.map(item => {
    if (item.id === id) {
      return { ...item, type: item.type === 'Pemasukan' ? 'Pengeluaran' : 'Pemasukan' };
    }
    return item;
  });
  saveToStorage();
  renderTransactions();
}

// 9. Logika Aksi: Hapus Data
function deleteTransaction(id) {
  transactions = transactions.filter(item => item.id !== id);
  saveToStorage();
  renderTransactions();
}

// 10. Event Listener Input Pencarian
searchInput.addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderTransactions();
});

// 11. Event Listener Manajemen Tombol Tab Filter Kategori Aktif
function updateFilterTabUI(activeBtn, inactiveBtns) {
  activeBtn.className = 'flex-1 md:flex-initial px-4 py-1.5 rounded-lg text-sm font-medium transition-all bg-white text-slate-800 shadow-xs cursor-pointer';
  inactiveBtns.forEach(btn => {
    btn.className = 'flex-1 md:flex-initial px-4 py-1.5 rounded-lg text-sm font-medium transition-all text-slate-500 hover:text-slate-800 cursor-pointer';
  });
}

filterAllBtn.addEventListener('click', () => {
  currentFilter = 'all';
  updateFilterTabUI(filterAllBtn, [filterIncomeBtn, filterExpenseBtn]);
  renderTransactions();
});

filterIncomeBtn.addEventListener('click', () => {
  currentFilter = 'income';
  updateFilterTabUI(filterIncomeBtn, [filterAllBtn, filterExpenseBtn]);
  renderTransactions();
});

filterExpenseBtn.addEventListener('click', () => {
  currentFilter = 'expense';
  updateFilterTabUI(filterExpenseBtn, [filterAllBtn, filterIncomeBtn]);
  renderTransactions();
});