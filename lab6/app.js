const commentForm = document.getElementById("commentForm");
const nameInput = document.getElementById("nameInput");
const textInput = document.getElementById("textInput");

const commentList = document.getElementById("commentList");
const counter = document.getElementById("counter");

const message = document.getElementById("message");

const NAME_MIN = 2;
const NAME_MAX = 30;
const TEXT_MIN = 1;
const TEXT_MAX = 200;

let comments = [];
let nextId = 1;

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message" + (type ? " " + type : "");
}

function validateComment(name, text) {
    if (name.length < NAME_MIN) {
        return "Ошибка: имя должно содержать минимум " + NAME_MIN + " символа.";
    }
    if (name.length > NAME_MAX) {
        return "Ошибка: имя не должно быть длиннее " + NAME_MAX + " символов (сейчас " + name.length + ").";
    }
    if (text.length < TEXT_MIN) {
        return "Ошибка: введите комментарий.";
    }
    if (text.length > TEXT_MAX) {
        return "Ошибка: комментарий не должен быть длиннее " + TEXT_MAX + " символов (сейчас " + text.length + ").";
    }
    return "";
}

function formatTime(date) {
    return date.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function createCommentItem(comment) {
    const item = document.createElement("li");

    const heading = document.createElement("h3");
    const time = document.createElement("span");
    time.className = "time";
    time.textContent = " · " + formatTime(comment.time);
    heading.append("№" + comment.id + " " + comment.name, time);

    const text = document.createElement("p");
    text.textContent = comment.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Удалить";
    deleteBtn.addEventListener("click", function () {
        deleteComment(comment);
    });

    item.append(heading, text, deleteBtn);

    return item;
}

function renderComments() {
    commentList.textContent = "";
    counter.textContent = "Всего комментариев: " + comments.length;

    if (comments.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty";
        empty.textContent = "Комментариев пока нет";
        commentList.append(empty);
        return;
    }

    const fragment = document.createDocumentFragment();
    for (const comment of comments) {
        fragment.append(createCommentItem(comment));
    }
    commentList.append(fragment);
}

function addComment(event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const text = textInput.value.trim();

    const error = validateComment(name, text);
    if (error !== "") {
        showMessage(error, "error");
        return;
    }

    comments.push({
        id: nextId,
        name: name,
        text: text,
        time: new Date()
    });
    nextId++;

    renderComments();
    showMessage("Комментарий добавлен", "success");

    nameInput.value = "";
    textInput.value = "";
}

function deleteComment(comment) {
    comments = comments.filter(function (item) {
        return item.id !== comment.id;
    });
    renderComments();
    showMessage("Комментарий №" + comment.id + " удалён", "success");
}

renderComments();

commentForm.addEventListener("submit", addComment);
