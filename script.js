let transactions = [];
let sortField = 'date';
let sortDirection = 'desc';

const categoryNames = {
  salary: 'Зарплата',
  mortgage: 'Ипотека',
  utilities: 'Коммунальные услуги',
  food: 'Еда',
  kids: 'Дети',
  transport: 'Транспорт',
  cafe: 'Кафе',
  shopping: 'Покупки',
  subscription: 'Подписки',
  health: 'Здоровье',
  entertainment: 'Развлечения',
  gift: 'Подарки',
  freelance: 'Фриланс'
};

const typeFilter = document.getElementById('typeFilter');
const categoryFilter = document.getElementById('categoryFilter');
const dateFrom = document.getElementById('dateFrom');
const dateTo = document.getElementById('dateTo');
const resetBtn = document.getElementById('resetBtn');
const tableBody = document.getElementById('tableBody');
const statusEl = document.getElementById('status');

async function loadData() {
  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`Ошибка загрузки data.json (HTTP ${response.status})`);
    }
    transactions = await response.json();
    populateCategories();
    setInitialDateBounds();
    render();
  } catch (error) {
    statusEl.textContent = 'Не удалось загрузить data.json. Убедитесь, что запущен локальный сервер.';
    console.error(error);
  }
}

function populateCategories() {
  const uniqueCategories = [...new Set(transactions.map(item => item.category))];
  uniqueCategories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = categoryNames[cat] || cat;
    categoryFilter.appendChild(option);
  });
}

function setInitialDateBounds() {
  if (transactions.length === 0) return;
  const dates = transactions.map(t => t.date).sort();
  dateFrom.value = dates[0];
  dateTo.value = dates[dates.length - 1];
}

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-');
  return `${day}.${month}.${year}`;
}

function formatMoney(amount) {
  return amount.toLocaleString('ru-RU') + ' ₽';
}

function getFilteredAndSortedData() {
  const filtered = transactions.filter(item => {
    if (typeFilter.value !== 'all' && item.type !== typeFilter.value) return false;
    if (categoryFilter.value !== 'all' && item.category !== categoryFilter.value) return false;
    if (dateFrom.value && item.date < dateFrom.value) return false;
    if (dateTo.value && item.date > dateTo.value) return false;
    return true;
  });

  return filtered.sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (sortField === 'amount') {
      valA = a.type === 'expense' ? -a.amount : a.amount;
      valB = b.type === 'expense' ? -b.amount : b.amount;
    } else if (sortField === 'category') {
      valA = categoryNames[a.category] || a.category;
      valB = categoryNames[b.category] || b.category;
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });
}

function render() {
  const data = getFilteredAndSortedData();
  tableBody.innerHTML = '';

  let totalIncome = 0;
  let totalExpense = 0;

  data.forEach(item => {
    if (item.type === 'income') {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }

    const tr = document.createElement('tr');
    const isIncome = item.type === 'income';
    const sign = isIncome ? '+' : '−';
    const amountClass = isIncome ? 'income-amount' : 'expense-amount';

    tr.innerHTML = `
      <td>${formatDate(item.date)}</td>
      <td>${isIncome ? 'Доход' : 'Расход'}</td>
      <td>${categoryNames[item.category] || item.category}</td>
      <td>${item.description}</td>
      <td class="${amountClass}">${sign}${formatMoney(item.amount)}</td>
    `;
    tableBody.appendChild(tr);
  });

  const balance = totalIncome - totalExpense;
  document.getElementById('totalIncome').textContent = formatMoney(totalIncome);
  document.getElementById('totalExpense').textContent = formatMoney(totalExpense);
  document.getElementById('balance').textContent = (balance < 0 ? '−' : '') + formatMoney(Math.abs(balance));
  document.getElementById('totalCount').textContent = data.length;

  updateSortIcons();
}

function updateSortIcons() {
  document.querySelectorAll('th[data-sort]').forEach(th => {
    const icon = th.querySelector('.sort-icon');
    if (th.dataset.sort === sortField) {
      icon.textContent = sortDirection === 'asc' ? '▲' : '▼';
    } else {
      icon.textContent = '';
    }
  });
}

document.querySelectorAll('th[data-sort]').forEach(th => {
  th.addEventListener('click', () => {
    const field = th.dataset.sort;
    if (sortField === field) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDirection = 'asc';
    }
    render();
  });
});

[typeFilter, categoryFilter, dateFrom, dateTo].forEach(el => {
  el.addEventListener('change', render);
});

resetBtn.addEventListener('click', () => {
  typeFilter.value = 'all';
  categoryFilter.value = 'all';
  setInitialDateBounds();
  sortField = 'date';
  sortDirection = 'desc';
  render();
});

loadData();
