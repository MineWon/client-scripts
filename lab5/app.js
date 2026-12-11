import { products, getCategories } from "./data.js";
import { renderProducts, fillCategories, showCount } from "./ui.js";

const searchInput = document.getElementById("searchInput");
const categorySelect = document.getElementById("categorySelect");
const sortSelect = document.getElementById("sortSelect");
const resetBtn = document.getElementById("resetBtn");

const productList = document.getElementById("productList");
const counter = document.getElementById("counter");

let search = "";
let category = "all";
let sort = "none";

function getVisibleProducts() {
    const result = [];
    for (const product of products) {
        const matchSearch = product.title.toLowerCase().includes(search);
        const matchCategory = category === "all" || product.category === category;
        if (matchSearch && matchCategory) {
            result.push(product);
        }
    }

    if (sort === "asc") {
        result.sort(function (a, b) {
            return a.price - b.price;
        });
    }
    else if (sort === "desc") {
        result.sort(function (a, b) {
            return b.price - a.price;
        });
    }

    return result;
}

function update() {
    const list = getVisibleProducts();
    renderProducts(list, productList);
    showCount(list.length, products.length, counter);
}

function resetFilters() {
    search = "";
    category = "all";
    sort = "none";

    searchInput.value = "";
    categorySelect.value = "all";
    sortSelect.value = "none";

    update();
}

fillCategories(getCategories(), categorySelect);
update();

searchInput.addEventListener("input", function () {
    search = searchInput.value.trim().toLowerCase();
    update();
});

categorySelect.addEventListener("change", function () {
    category = categorySelect.value;
    update();
});

sortSelect.addEventListener("change", function () {
    sort = sortSelect.value;
    update();
});

resetBtn.addEventListener("click", resetFilters);
