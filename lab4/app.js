const bookForm = document.getElementById("bookForm");
const titleInput = document.getElementById("titleInput");

const bookList = document.getElementById("bookList");
const FilterAll = document.getElementById("filter-btn-all");
const FilterToRead = document.getElementById("filter-btn-to-read");
const FilterRead = document.getElementById("filter-btn-read");

const message = document.getElementById("message");

let books = [];
let currentFilter = "all";

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message" + (type ? " " + type : "");
}

function getName(value) {
    if (value === "all") {
        return "Все";
    }
    if (value === "toread") {
        return "К прочтению";
    }
    return "Прочитано";
}

function isValidBook(book) {
    return book !== null &&
        typeof book.id === "string" &&
        typeof book.title === "string" && book.title.trim() !== "" &&
        (book.status === "toread" || book.status === "read");
}

function loadBooks() {
    try {
        const raw = localStorage.getItem("books");
        if (raw === null) {
            return [];
        }

        const data = JSON.parse(raw);
        if (!Array.isArray(data)) {
            throw new Error("ожидался массив");
        }
        for (const book of data) {
            if (!isValidBook(book)) {
                throw new Error("неверная запись");
            }
        }

        return data;
    }
    catch (err) {
        showMessage("В списке книг ошибка", "warning");
        return [];
    }
}

function saveBooks() {
    try {
        localStorage.setItem("books", JSON.stringify(books));
        return true;
    }
    catch (err) {
        showMessage("Ошибка: не удалось сохранить список", "error");
        return false;
    }
}

function loadFilter() {
    try {
        const filter = localStorage.getItem("filter");
        if (filter === "toread" || filter === "read") {
            return filter;
        }
        return "all";
    }
    catch (err) {
        return "all";
    }
}

function saveFilter() {
    try {
        localStorage.setItem("filter", currentFilter);
    }
    catch (err) {
        showMessage("Ошибка: не удалось сохранить фильтр.", "error");
    }
}

function loadDraft() {
    try {
        const draft = sessionStorage.getItem("draft");
        if (draft === null) {
            return "";
        }
        return draft;
    }
    catch (err) {
        return "";
    }
}

function saveDraft() {
    try {
        sessionStorage.setItem("draft", titleInput.value);
    }
    catch (err) {
        showMessage("Ошибка: не удалось сохранить черновик.", "error");
    }
}

function clearDraft() {
    try {
        sessionStorage.removeItem("draft");
    }
    catch (err) {
        showMessage("Ошибка", "error")
    }
}

function createBookItem(book) {
    const item = document.createElement("li");

    const heading = document.createElement("h3");
    const status = document.createElement("p");

    heading.textContent = book.title;
    status.textContent = "Статус: " + getName(book.status);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    if (book.status === "read") {
        item.classList.add("read");
        toggleBtn.textContent = "Вернуть в «К прочтению»";
    } else {
        toggleBtn.textContent = "Отметить прочитанной";
    }
    toggleBtn.addEventListener("click", function () {
        toggleStatus(book);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Удалить";
    deleteBtn.addEventListener("click", function () {
        deleteBook(book);
    });

    item.append(heading, status, toggleBtn, deleteBtn);

    return item;
}

function getVisibleBooks() {
    const result = [];
    for (const book of books) {
        if (currentFilter === "all" || book.status === currentFilter) {
            result.push(book);
        }
    }
    return result;
}

function renderBooks() {
    bookList.textContent = "";
    const list = getVisibleBooks();

    if (list.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "Нет записей";
        bookList.append(empty);
    }

    for (const book of list) {
        bookList.append(createBookItem(book));
    }
    


    FilterAll.classList.remove("active");
    FilterToRead.classList.remove("active");
    FilterRead.classList.remove("active");

    if (currentFilter === "all") {
        FilterAll.classList.add("active");
    } 
    else if (currentFilter === "toread") {
        FilterToRead.classList.add("active");
    } 
    else {
        FilterRead.classList.add("active");
    }
}

function commit(text) {
    if (saveBooks()) {
        showMessage(text, "success");
    }
    renderBooks();
}

function addBook(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    if (title === "") {
        showMessage("Ошибка: введите название.", "error");
        return;
    }

    books.push({
        id: crypto.randomUUID(),
        title: title,
        status: "toread"
    });
    commit("Запись «" + title + "» добавлена");

    titleInput.value = "";
    clearDraft();
}

function toggleStatus(book) {
    if (book.status === "read") {
        book.status = "toread";
    } else {
        book.status = "read";
    }
    commit("Статус записи «" + book.title + "» изменён");
}

function deleteBook(book) {
    books = books.filter(function (item) {
        return item.id !== book.id;
    });
    commit("Запись «" + book.title + "» удалена");
}

function setFilter(filter) {
    currentFilter = filter;
    saveFilter();
    renderBooks();
}

books = loadBooks();
currentFilter = loadFilter();
titleInput.value = loadDraft();
renderBooks();

bookForm.addEventListener("submit", addBook);
titleInput.addEventListener("input", saveDraft);

FilterAll.addEventListener("click", function () {
    setFilter("all");
});
FilterToRead.addEventListener("click", function () {
    setFilter("toread");
});
FilterRead.addEventListener("click", function () {
    setFilter("read");
});