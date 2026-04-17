import { groupTransactionsByDate , formatDate , getSummaryData , groupByCategory } from "./data.js";


export function renderTransactions(transactions, container) {
    container.innerHTML = "";

    const grouped = groupTransactionsByDate(transactions);

    Object.keys(grouped)
        .sort((a, b) => new Date(b) - new Date(a)) 
        .forEach(date => {
        const group = grouped[date];

        // 📅 Header da data
        const header = document.createElement("div");
        header.className = "transaction-date-group";
        header.textContent = `${formatDate(date)}`;

        container.appendChild(header);

        // 💳 Transações daquele dia
        group.forEach(tx => {
            const row = document.createElement("div");
            row.className = "transaction-item";

            row.innerHTML = `
                <div class="transaction-left">
                    <div class="transaction-description">${tx.description}</div>
                    <div class="transaction-category">${tx.category}</div>
                </div>

                <div class="transaction-value ${
                    tx.value < 0 ? "negative" : "positive"
                }">
                    ${tx.value.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL"
                    })}
                </div>
            `;

            container.appendChild(row);
        });
    });
}



export function renderTopCredit({ transactions }) {

    if (!Array.isArray(transactions)) {
        console.warn("Invalid transactions:", transactions);
        return document.createElement("div");
    }

    const container = document.createElement("div");
    container.className = "top-layout";

    // 💳 Card visual
    const cardVisual = document.createElement("div");
    cardVisual.className = "credit-card";

    const chip = document.createElement("div");
    chip.className = "credit-card-chip";

    const number = document.createElement("div");
    number.className = "credit-card-number";
    number.textContent = "•••• •••• •••• 1234";

    cardVisual.append(chip, number);

    // 📊 Barra
    const progressContainer = document.createElement("div");
    renderCreditBar(transactions, progressContainer);

    const summaryData = getSummaryData(transactions);

    const summary = document.createElement("div");
    summary.className = "summary-box";

    summary.innerHTML = `
        <div><span>Spent</span><strong>${summaryData.spent.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></div>
        <div><span>Remaining</span><strong>${summaryData.remaining.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></div>
        <div><span>Transactions</span><strong>${summaryData.count}</strong></div>
        <div><span>Top category</span><strong>${summaryData.topCategory}</strong></div>
        <div><span>Biggest</span><strong>${summaryData.biggestExpense.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></div>
        <div><span>Average</span><strong>${summaryData.avg.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></div>
    `;
    

    container.append(cardVisual, progressContainer, summary);

    return container;
}

function renderCreditBar(transactions, container) {
    let totalSpent = 0;

    transactions.forEach(t => {
        const raw = t.value ?? t.amount ?? 0;
        const value = parseFloat(raw);

        if (value < 0) totalSpent += Math.abs(value);
    });

    const limit = 2300; // fixed for demo

    const percentage = Math.min((totalSpent / limit) * 100, 100);

    container.innerHTML = `
        <div class="bar-container">
            <div class="bar-fill" style="width: ${percentage}%"></div>
        </div>

        <div class="bar-labels">
            <span>Used: ${totalSpent.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}</span>

            <span>Limit: ${limit.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL"
            })}</span>
        </div>
    `;
}



export function renderCategoryBars(transactions, container, handleCategoryClick) {
    container.innerHTML = "";

    const data = groupByCategory(transactions);
    const entries = Object.entries(data).sort((a, b) => b[1] - a[1]);
    const max = entries[0]?.[1] || 1;

    entries.forEach(([category, value]) => {
        const row = document.createElement("div");
        row.className = "category-bar-row";

        const percentage = (value / max) * 100;

        row.innerHTML = `
            <div class="category-bar-label">
                <span>${category}</span>
                <span>${value.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}</span>
            </div>

            <div class="category-bar-container">
                <div class="category-bar-fill" style="width: ${percentage}%"></div>
            </div>
        `;

        // 🔥 clique para filtrar (com state)
        row.addEventListener("click", () => {
            handleCategoryClick(category);
        });

        container.appendChild(row);
    });
}
