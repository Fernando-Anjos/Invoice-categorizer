const CATEGORIES = {
    Food: ["ifood", "restaurant", "snack", "bakery"],
    Transport: ["uber", "99", "parking", "gas"],
    Subscriptions: ["netflix", "prime", "spotify", "hbo", "audible"],
    Groceries: ["supermarket", "market", "convenience"],
    Clothing: ["clothes", "renner", "store"],
    Health: ["pharmacy"],
    Leisure: ["cinema"],
    Others: []
};


export function groupTransactionsByDate(transactions) {
    return transactions.reduce((acc, tx) => {
        const date = tx.date;

        if (!acc[date]) {
            acc[date] = [];
        }

        acc[date].push(tx);
        return acc;
    }, {});
}

export function formatDate(dateString) {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");

    return `${day}-${month}`;
}


export function getSummaryData(transactions, limit = 2300) {
    let spent = 0;
    let count = transactions.length;
    let biggestExpense = 0;

    const categoryMap = {};

    transactions.forEach(t => {
        if (t.value < 0) {
            const abs = Math.abs(t.value);

            spent += abs;

            if (abs > biggestExpense) {
                biggestExpense = abs;
            }

            // categorias
            if (!categoryMap[t.category]) {
                categoryMap[t.category] = 0;
            }

            categoryMap[t.category] += abs;
        }
    });

    const remaining = limit - spent;

    const topCategory = Object.entries(categoryMap)
        .sort((a, b) => b[1] - a[1])[0]?.[0] || "-";

    const avg = count > 0 ? spent / count : 0;

    return {
        spent,
        remaining,
        count,
        topCategory,
        biggestExpense,
        avg
    };
}


export function groupByCategory(transactions) {
    const result = {};

    transactions.forEach(t => {
        const category = t.category || "Other";

        if (!result[category]) {
            result[category] = 0;
        }

        // só soma gastos (valor negativo)
        if (t.value < 0) {
            result[category] += Math.abs(t.value);
        }
    });

    return result;
}

export function applyCategories(transactions) {
    return transactions.map(tx => ({
        ...tx,
        category: categorizeTransaction(tx.description)
    }));
}


export function parseCSV(text) {
    const lines = text.split("\n");
    const headers = lines[0].split(",");

    return lines.slice(1).map(line => {
        const values = line.split(",");

        const obj = {};
        headers.forEach((header, index) => {
            obj[header.trim()] = values[index];
        });

        return {
            date: obj.date,
            description: obj.description,
            value: parseFloat(obj.value)
        };
    });
}

export function categorizeTransaction(description) {
    if (!description) return "others";

    const text = description.toLowerCase().trim();

    for (const category in CATEGORIES) {
        const keywords = CATEGORIES[category];

        for (const keyword of keywords) {
            if (text.includes(keyword)) {
                return category;
            }
        }
    }

    return "others";
}






