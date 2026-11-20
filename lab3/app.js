const API_URL="https://jsonplaceholder.typicode.com/";
const GET_URL = API_URL + "posts?_limit=5";

const loadBtn = document.getElementById("loadBtn");
const createBtn = document.getElementById("createBtn");

const postList = document.getElementById("postList");

const postForm = document.getElementById("postForm");
const titleInput = document.getElementById("title");
const bodyInput = document.getElementById("text");

const message = document.getElementById("message");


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


function renderPosts(posts) {
    postList.textContent="";
    for (const post of posts) {
        postList.append(createPostItem(post));
    }
}

async function loadPosts() {
    showMessage("Загрузка постов...", "loading");
    loadBtn.disabled = true;

    try {
        const response = await fetch(GET_URL);
        if (!response.ok) {
            throw new Error(httpErrorText(response.status));
        }

        const posts = await response.json();

        renderPosts(posts);
        showMessage("Посты успешно загружены", "success");
    }
    catch (err){
        showMessage("Ошибка: " + errorInfo(err), "error");
    }
    finally {
        loadBtn.disabled = false;
    }
}

async function createPost(event) {
    event.preventDefault();
    
    const title = titleInput.value.trim();
    const body = bodyInput.value.trim();

    if (title === "" || body === "") {
        showMessage("Заполните заголовок и текст публикации.", "error");
        return;
    }

    showMessage("Отправка поста...", "loading");
    createBtn.disabled = true;

    try {
        const response = await fetch(API_URL + "posts", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({title: title, body: body, userId: 1})
        });
        if (!response.ok) {
            throw new Error(httpErrorText(response.status));
        }

        const created = await response.json();
        postList.prepend(createPostItem(created));
        showMessage("Пост создан. | Заголововк: " + created.title + " | ID: " + created.id, "success");
        postForm.reset();
    }
    catch(err)
    {
        showMessage("Не удалось создать публикацию: " + errorInfo(err), "error");
    }
    finally {
        createBtn.disabled = false;
    }
}

loadBtn.addEventListener("click", loadPosts);
postForm.addEventListener("submit", createPost);