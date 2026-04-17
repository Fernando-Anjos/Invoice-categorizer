// Entry point for the dashboard demo
// Handles data loading, state management and UI updates

import { renderTransactions , renderTopCredit , renderCategoryBars} from "./render.js";
import { applyCategories , parseCSV } from "./data.js";

const state = {
    transactions: null,
    completeTransactions: null,
    currentContainer: null
};

let activeCategory = null;

export function handleCategoryClick(category) {
    if (!state.currentContainer) return;

    // toggle (clicou de novo → limpa filtro)
    if (activeCategory === category) {
        activeCategory = null;
        renderTransactions(state.completeTransactions, state.currentContainer);
        return;
    }

    activeCategory = category;

    const filtered = state.completeTransactions.filter(
        t => t.category === category
    );

    renderTransactions(filtered, state.currentContainer);
}


async function loadCSV() {
    const response = await fetch("data/transactions.csv");

    if (!response.ok) {
        throw new Error("Failed to load CSV");
    }

    const text = await response.text();
   
    const transactions = parseCSV(text);

    // 🔥 MAIN PROCESSING STEP
    const categorized = applyCategories(transactions);

    // salvar estado
    state.transactions = categorized;
    state.completeTransactions = categorized;

    // HEADER
    const header = document.getElementById("head-card");
    header.innerHTML = "";
    header.appendChild(renderTopCredit({ transactions: categorized }));

    // LISTA
    const list = document.getElementById("transaction-list-card");
    if (list) {
        renderTransactions(categorized, list);
        state.currentContainer = list;
    }

    // BARRAS
    const categoryContainer = document.querySelector(".categories");
    if (categoryContainer) {
        renderCategoryBars(categorized, categoryContainer, handleCategoryClick);
    }
}

loadCSV();


