const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const totalIncome = document.getElementById("total-income");
const totalExpenses = document.getElementById("total-expenses");
const balanceElement = document.getElementById("balance");

const transactionList = document.getElementById("transaction-list");
const errorMessage = document.getElementById("error-message");


let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}


dateInput.value = new Date().toISOString().split("T")[0];

const saveTransactions = () => {
    try {
        localStorage.setItem("transactions", JSON.stringify(transactions));
    } catch (error) {
        errorMessage.textContent = "Unable to save data in browser storage.";
    }
};


const formatAmount = (amount) => {
    return "₹" + amount.toFixed(2);
};


const updateSummary = () => {

    const income = transactions
        .filter(({ type }) => type === "income")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    const expenses = transactions
        .filter(({ type }) => type === "expense")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    const balance = income - expenses;

    totalIncome.textContent = formatAmount(income);
    totalExpenses.textContent = formatAmount(expenses);
    balanceElement.textContent = formatAmount(balance);
};


const displayTransactions = () => {

    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <p class="empty-message">
                No transactions yet. Add your first transaction!
            </p>
        `;
        return;
    }

    transactions.forEach((transaction) => {

        const { id, description, amount, type, category, date } = transaction;

        const transactionElement = document.createElement("div");

        transactionElement.classList.add("transaction-item");

        const sign = type === "income" ? "+" : "-";

        transactionElement.innerHTML = `
            <div class="transaction-info">
                <h3>${description}</h3>
                <p>${category} | ${date}</p>
            </div>

            <div class="transaction-right">
                <span class="transaction-amount ${type}">
                    ${sign}${formatAmount(amount)}
                </span>

                <button class="delete-btn" data-id="${id}">
                    Delete
                </button>
            </div>
        `;

        transactionList.appendChild(transactionElement);
    });
};


transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    errorMessage.textContent = "";

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;


    if (!description || !amountInput.value || !type || !category || !date) {
        errorMessage.textContent = "Please fill in all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be a positive number.";
        return;
    }


    const transaction = {
        id: Date.now(),
        description,
        amount,
        type,
        category,
        date
    };


    transactions.push(transaction);

    
    saveTransactions();
    updateSummary();
    displayTransactions();

  
    transactionForm.reset();

   
    dateInput.value = new Date().toISOString().split("T")[0];
});

transactionList.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete-btn")) {

        const id = Number(event.target.dataset.id);

        transactions = transactions.filter(
            transaction => transaction.id !== id
        );

        saveTransactions();
        updateSummary();
        displayTransactions();
    }
});


updateSummary();
displayTransactions();
