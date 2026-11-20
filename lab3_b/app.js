const API_URL="https://jsonplaceholder.typicode.com/";

const loadUsersBtn = document.getElementById("loadUsersBtn");

const postList = document.getElementById("postList");
const userList = document.getElementById("userlist")

const filterInput = document.getElementById("filter");

const message = document.getElementById("message");


let users = [];

function showMessage(text, type) {
    message.textContent=text
    message.className = "message" + (type ? " " + type : "");
}

function errorInfo(err) {
  if (err.name === "TypeError") {
    return "нет связи с сервером. Проверьте подключение к интернету.";
  }
  if (err.name === "SyntaxError") {
    return "сервер вернул данные в неверном формате.";
  }

  return err.message;
}

function httpErrorText(status) {
  if (status === 404) {
    return "ресурс не найден (код 404).";
  }
  if (status >= 500) {
    return "ошибка на стороне сервера (код " + status + ").";
  }
  return "сервер ответил кодом " + status + ".";
}

function createPostItem(post) {
    const item = document.createElement("li");

    const heading = document.createElement("h3");
    const text = document.createElement("p");

    heading.textContent = post.title;
    text.textContent = post.body;

    item.append(heading, text);
    
    return item;
}

function createUserItem(user) {
    const item = document.createElement("li");

    const username = document.createElement("h3");
    const body = document.createElement("p");

    username.textContent = user.name;
    body.textContent = "id: " + user.id + " email: " + user.email + " city: " + user.address.city;
    
    const showPostsBtn = document.createElement('button');
    showPostsBtn.type = "button";
    showPostsBtn.textContent = "Показать публикации";
    showPostsBtn.addEventListener("click", function () {
        loadUserPosts(user.id);
    });

    item.append(username, body, showPostsBtn);
    
    return item;
}

function getVisibleUsers() {
    const query = filterInput.value.trim().toLowerCase();
    return users.filter(user => user.name.toLowerCase().includes(query));
}

function renderUsers(list) {
    userList.textContent = '';

    if (list.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "Пользователи не найдены";
        userList.append(empty);
        return;
    }

    for (const user of list) {
        userList.append(createUserItem(user));
    }
}

function renderUsersList() {
    renderUsers(getVisibleUsers());
}

function renderPosts(posts) {
    postList.textContent="";
    for (const post of posts) {
        postList.append(createPostItem(post));
    }
}

async function loadUsers() {
    showMessage("Загрузка пользователей...", "loading");
    loadUsersBtn.disabled = true;

    try {
        const response = await fetch(API_URL + "users/")
        if (!response.ok)
        {
            throw new Error(httpErrorText(response.status));
        }

        users = await response.json();

        renderUsers(users);
        showMessage("Пользователи успешно загружены", "success");
    }
    catch (err) {
        showMessage("Ошибка: " + errorInfo(err), "error");
    }
    finally
    {
        loadUsersBtn.disabled = false;
    }
}

async function loadUserPosts(userId) {
    showMessage("Загрузка публикаций...", "loading");
    loadUsersBtn.disabled = true;

    try {
        const response = await fetch(API_URL + "posts?userId=" + userId);
        if (!response.ok) {
            throw new Error(httpErrorText(response.status));
        }

        const posts = await response.json();

        renderPosts(posts.slice(0, 3));
        showMessage("Публикации успешно загружены", "success");
    }
    catch (err) {
        showMessage("Ошибка: " + errorInfo(err), "error");
    }
    finally {
        loadUsersBtn.disabled = false;
    }
}

loadUsersBtn.addEventListener("click", loadUsers);
filterInput.addEventListener("input", renderUsersList);
