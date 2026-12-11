export const products = [
    { id: 1, title: "Ноутбук ASUS ROG STRIX SCAR 2", category: "Ноутбуки", price: 230000 },
    { id: 2, title: "Ноутбук Apple MacBook Pro M4 PRO", category: "Ноутбуки", price: 109990 },
    { id: 3, title: "Смартфон Samsung Galaxy A55", category: "Смартфоны", price: 34990 },
    { id: 4, title: "Смартфон iPhone 14 Pro Max", category: "Смартфоны", price: 129990 },
    { id: 5, title: "Наушники Sony WH-1000XM5", category: "Аудио", price: 32990 },
    { id: 6, title: "Колонка JBL", category: "Аудио", price: 11990 },
    { id: 7, title: "Клавиатура Logitech K380", category: "Аксессуары", price: 3990 },
    { id: 8, title: "Мышь Logitech MX Master 3S", category: "Аксессуары", price: 9490 },
    { id: 9, title: "Монитор Samsung Odyssey G5", category: "Мониторы", price: 24490 }
];

export function getCategories() {
    const result = [];
    for (const product of products) {
        if (!result.includes(product.category)) {
            result.push(product.category);
        }
    }
    return result;
}
