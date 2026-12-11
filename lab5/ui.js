function createProductCard(product) {
    const item = document.createElement("li");
    item.className = "card";

    const heading = document.createElement("h3");
    heading.textContent = product.title;

    const category = document.createElement("p");
    category.className = "category";
    category.textContent = product.category;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = product.price + " руб.";

    item.append(heading, category, price);

    return item;
}

export function renderProducts(list, container) {
    container.textContent = "";

    if (list.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "Товары не найдены";
        container.append(empty);
        return;
    }

    for (const product of list) {
        container.append(createProductCard(product));
    }
}

export function fillCategories(categories, select) {
    for (const category of categories) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        select.append(option);
    }
}

export function showCount(count, total, element) {
    element.textContent = "Показано товаров: " + count + " из " + total;
}
