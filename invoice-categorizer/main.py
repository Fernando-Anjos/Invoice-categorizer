import csv

CATEGORIES = {
    "Alimentação": ["IFOOD"],
    "Transporte": ["UBER"],
    "Assinaturas": ["NETFLIX"],
    "Mercado": ["SUPERMERCADO"]
}

def categorize(description):
    description = description.upper()
    
    for category, keywords in CATEGORIES.items():
        for word in keywords:
            if word in description:
                return category
    return "Outros"

with open("transactions.csv", newline="", encoding="utf-8") as file:
    reader = csv.DictReader(file)
    
    for row in reader:
        category = categorize(row["description"])
        print(f'{row["description"]} → {category}')