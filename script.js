
// Get HTML Elements

const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpenses = document.getElementById("totalExpenses");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");

const themeToggle = document.getElementById("themeToggle");
const exportBtn = document.getElementById("exportBtn");
const categoryChart = document.getElementById("categoryChart");

// Load Transactions from Local Storage

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set Today's Date

dateInput.value = new Date().toISOString().split("T")[0];

// Format Currency

function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
}

// Save Transactions

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Add Transaction

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    // Validation

    if (!description || !amountInput.value ||
        !type || !category || !date) {

        errorMessage.textContent =
            "Please fill in all the fields.";

        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {

        errorMessage.textContent =
            "Amount must be a positive number.";

        return;
    }

    // Create Transaction Object

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount,
        type,
        category,
        date
    };

    // Add Transaction

    transactions.push(transaction);

    saveTransactions();

    updateDashboard();

    transactionForm.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    errorMessage.textContent = "";

});

// Update Dashboard

function updateDashboard() {

    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }

    });

    const currentBalance = income - expenses;

    totalIncome.textContent = formatCurrency(income);
    totalExpenses.textContent = formatCurrency(expenses);
    balance.textContent = formatCurrency(currentBalance);

    displayTransactions();

    displayCategoryChart();
}

// Display Transactions

function displayTransactions() {

    transactionList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();
    const selectedType = filterType.value;

    const filteredTransactions = transactions
        .filter(transaction => {

            const matchesSearch =
                transaction.description.toLowerCase()
                    .includes(searchText) ||
                transaction.category.toLowerCase()
                    .includes(searchText);

            const matchesType =
                selectedType === "all" ||
                transaction.type === selectedType;

            return matchesSearch && matchesType;

        })
        .sort((a, b) => b.date.localeCompare(a.date));

    if (filteredTransactions.length === 0) {

        const message = document.createElement("p");
        message.className = "empty-message";

        message.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No matching transactions found.";

        transactionList.appendChild(message);

        return;
    }

    filteredTransactions.forEach(transaction => {

        const item = document.createElement("div");
        item.className = "transaction-item";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const heading = document.createElement("h4");
        heading.textContent = transaction.description;

        const details = document.createElement("p");
        details.textContent =
            `${transaction.category} • ${transaction.date}`;

        info.append(heading, details);

        const right = document.createElement("div");
        right.className = "transaction-right";

        const amount = document.createElement("span");

        const isIncome = transaction.type === "income";

        amount.className = isIncome
            ? "transaction-amount income-text"
            : "transaction-amount expense-text";

        amount.textContent =
            `${isIncome ? "+" : "-"}${formatCurrency(transaction.amount)}`;

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${transaction.description}`
        );

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        right.append(amount, deleteButton);

        item.append(info, right);

        transactionList.appendChild(item);

    });

}

// Delete Transaction

function deleteTransaction(id) {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();

    updateDashboard();

}

// Search Transactions

searchInput.addEventListener("input", displayTransactions);

// Filter Transactions

filterType.addEventListener("change", displayTransactions);

// Category-wise Expense Chart

function displayCategoryChart() {

    categoryChart.innerHTML = "";

    const categoryTotals = {};

    transactions.forEach(transaction => {

        if (transaction.type === "expense") {

            categoryTotals[transaction.category] =
                (categoryTotals[transaction.category] || 0) +
                transaction.amount;

        }

    });

    const categories = Object.entries(categoryTotals);

    if (categories.length === 0) {

        categoryChart.textContent =
            "No expense data available.";

        return;
    }

    const total = categories.reduce(
        (sum, item) => sum + item[1],
        0
    );

    categories.forEach(([category, amount]) => {

        const percentage = (amount / total) * 100;

        const wrapper = document.createElement("div");
        wrapper.className = "category-item";

        const heading = document.createElement("div");
        heading.className = "category-heading";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");
        value.textContent =
            `${formatCurrency(amount)} (${percentage.toFixed(1)}%)`;

        heading.append(name, value);

        const bar = document.createElement("div");
        bar.className = "progress-bar";

        const progress = document.createElement("div");
        progress.className = "progress";

        progress.style.width = `${percentage}%`;

        bar.appendChild(progress);

        wrapper.append(heading, bar);

        categoryChart.appendChild(wrapper);

    });

}

// Dark / Light Mode

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

    localStorage.setItem("darkMode", isDark);

});

// Restore Theme

if (localStorage.getItem("darkMode") === "true") {

    document.body.classList.add("dark");

    themeToggle.textContent = "☀️ Light Mode";

}

// Export Transactions as CSV

exportBtn.addEventListener("click", function() {

    if (transactions.length === 0) {

        alert("No transactions available to export.");

        return;
    }

    const headers = [
        "Description",
        "Amount",
        "Type",
        "Category",
        "Date"
    ];

    const rows = transactions.map(transaction => [

        transaction.description,
        transaction.amount,
        transaction.type,
        transaction.category,
        transaction.date

    ]);

    // Escape CSV values safely

    const csvContent = [headers, ...rows]
        .map(row => row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(","))
        .join("\n");

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "student-transactions.csv";

    link.click();

    URL.revokeObjectURL(url);

});

// Initial Dashboard Load

updateDashboard();
