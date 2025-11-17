const amountInp = document.getElementById('amount');
const categoryInp = document.getElementById('category');
const noteInp = document.getElementById('note');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('expenses-list');
const totalSpan = document.getElementById('total');
const langToggle = document.getElementById('lang-toggle');

let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

// Load on start
displayExpenses();
drawChart();

// Add expense
addBtn.addEventListener('click', () => {
  const amount = amountInp.value.trim();
  const category = categoryInp.value;
  const note = noteInp.value.trim();

  if (!amount || !category) {
    alert('رقم اور کیٹیگری درکار ہیں');
    return;
  }

  const expense = {
    id: Date.now(),
    amount: parseInt(amount),
    category,
    note: note || 'کوئی نوٹ نہیں',
    date: new Date().toLocaleDateString('ur-PK')
  };

  expenses.push(expense);
  saveAndRefresh();

  amountInp.value = '';
  categoryInp.value = '';
  noteInp.value = '';
});

// Display expenses
function displayExpenses() {
  list.innerHTML = '';
  let total = 0;

  expenses.forEach(exp => {
    total += exp.amount;

    const div = document.createElement('div');
    div.className = 'expense-item';
    div.innerHTML = `
      <div>
        <div class="urdu font-bold text-xl">₨ ${exp.amount.toLocaleString()}</div>
        <div class="text-gray-600 urdu">${exp.category}</div>
        <div class="text-sm text-gray-500">${exp.note} • ${exp.date}</div>
      </div>
      <button onclick="deleteExpense(${exp.id})" class="delete-btn">✖</button>
    `;
    list.appendChild(div);
  });

  totalSpan.textContent = total.toLocaleString();
}

// Delete
function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveAndRefresh();
}

// Save + refresh
function saveAndRefresh() {
  localStorage.setItem('expenses', JSON.stringify(expenses));
  displayExpenses();
  drawChart();
}

// Export to CSV
function exportCSV() {
  let csv = "تاریخ,کیٹیگری,رقم,نوٹ\n";
  expenses.forEach(e => {
    csv += `${e.date},${e.category},${e.amount},${e.note}\n`;
  });
  const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = "Kharcha-Book-" + new Date().toLocaleDateString('ur-PK') + ".csv";
  link.click();
}

// Chart (simple bar using Chart.js CDN)
function drawChart() {
  const ctx = document.getElementById('chart');
  if (!ctx) return;

  const categoryTotals = {};
  expenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(categoryTotals),
      datasets: [{
        label: 'کل خرچہ',
        data: Object.values(categoryTotals),
        backgroundColor: '#10b981'
      }]
    },
    options: { responsive: true, plugins: { legend: { display: false } } }
  });
}

// Language toggle
langToggle.addEventListener('click', () => {
  const isUrdu = document.body.dir === 'rtl';
  document.body.dir = isUrdu ? 'ltr' : 'rtl';
  document.querySelectorAll('.urdu').forEach(el => el.classList.toggle('hidden'));
  document.querySelectorAll('.english').forEach(el => el.classList.toggle('hidden'));
  langToggle.textContent = isUrdu ? 'اردو میں بدلیں' : 'Switch to Urdu';
});