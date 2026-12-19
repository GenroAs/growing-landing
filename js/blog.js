/* Лаба 15, задания 09–10. Раздел Blog: посты и авторы из JSONPlaceholder,
   поиск + фильтр по автору, «Показать ещё» (+6), комментарии по кнопке. */
import { API_URL, requestJSON } from "./api.js";

const PAGE_SIZE = 6;

const blogSearch = document.querySelector("#blog-search");
const blogAuthor = document.querySelector("#blog-author");
const blogStatus = document.querySelector("#blog-status");
const blogRetry = document.querySelector("#blog-retry");
const blogList = document.querySelector("#blog-list");
const blogMore = document.querySelector("#blog-more");
const blogCount = document.querySelector("#blog-count");

let posts = [];
let users = [];
let query = "";
let authorId = "all";
let limit = PAGE_SIZE;
let loading = false;
let bound = false;

// Состояние комментариев по id поста: переживает перерисовку карточек.
const commentsState = new Map();

export function filterPosts(list, searchQuery, selectedAuthorId) {
    const q = searchQuery.trim().toLowerCase();
    return list.filter(post => {
        const matchesTitle = post.title.toLowerCase().includes(q);
        const matchesAuthor = selectedAuthorId === "all" || post.userId === Number(selectedAuthorId);
        return matchesTitle && matchesAuthor;
    });
}

/* ---------- состояния всего блога ---------- */
function showBlogState(state, message = "") {
    blogStatus.dataset.state = state;
    blogStatus.textContent = message;
    blogStatus.hidden = state === "success";
    blogRetry.hidden = state !== "error";
    blogRetry.disabled = state === "loading";
    blogList.setAttribute("aria-busy", String(state === "loading"));
    if (state === "loading" || state === "error") {
        blogList.replaceChildren();
        blogMore.hidden = true;
        blogCount.textContent = "";
    }
}

/* ---------- карточки ---------- */
function createPostCard(post) {
    const author = users.find(user => user.id === post.userId);

    const card = document.createElement("article");
    card.classList.add("blog-card");
    card.dataset.postId = post.id;

    const title = document.createElement("h3");
    title.textContent = post.title;

    const name = document.createElement("p");
    name.classList.add("blog-author");
    name.textContent = author?.name ?? "Неизвестный автор";

    const body = document.createElement("p");
    body.classList.add("blog-body");
    body.textContent = post.body;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.classList.add("button", "button-outline", "blog-toggle");
    toggleBtn.addEventListener("click", () => toggleComments(post.id));

    const comments = document.createElement("div");
    comments.classList.add("blog-comments");
    comments.hidden = true;

    const commentsInfo = document.createElement("p");
    commentsInfo.classList.add("comments-status");
    commentsInfo.setAttribute("role", "status");

    const commentsRetry = document.createElement("button");
    commentsRetry.type = "button";
    commentsRetry.classList.add("button", "button-outline", "comments-retry");
    commentsRetry.textContent = "Повторить";
    commentsRetry.addEventListener("click", () => loadComments(post.id));

    const commentsList = document.createElement("ul");
    commentsList.classList.add("comments-list");

    comments.append(commentsInfo, commentsRetry, commentsList);
    card.append(title, name, body, toggleBtn, comments);

    updateCommentsView(card, post.id);
    return card;
}

function renderBlog() {
    const filtered = filterPosts(posts, query, authorId);
    const visible = filtered.slice(0, limit);

    blogList.replaceChildren(...visible.map(createPostCard));
    blogCount.textContent = "Найдено: " + filtered.length + " из " + posts.length + " • Показано: " + visible.length;
    blogMore.hidden = limit >= filtered.length;

    if (posts.length === 0) {
        showBlogState("empty", "Постов пока нет.");
    } else if (filtered.length === 0) {
        showBlogState("empty", "По вашему запросу ничего не найдено. Измените поиск или автора.");
    } else {
        showBlogState("success");
    }
}

function fillAuthors() {
    const options = users.map(user => {
        const option = document.createElement("option");
        option.value = String(user.id);
        option.textContent = user.name;
        return option;
    });
    const all = document.createElement("option");
    all.value = "all";
    all.textContent = "Все авторы";
    blogAuthor.replaceChildren(all, ...options);
    blogAuthor.value = authorId;
}

/* ---------- комментарии ---------- */
function getState(postId) {
    if (!commentsState.has(postId)) {
        commentsState.set(postId, { status: "idle", open: false, comments: [] });
    }
    return commentsState.get(postId);
}

// Перерисовывает область комментариев ТЕКУЩЕЙ карточки поста.
function updateCommentsView(card, postId) {
    const state = getState(postId);
    const toggleBtn = card.querySelector(".blog-toggle");
    const area = card.querySelector(".blog-comments");
    const info = card.querySelector(".comments-status");
    const retry = card.querySelector(".comments-retry");
    const list = card.querySelector(".comments-list");

    toggleBtn.textContent = state.open ? "Скрыть комментарии" : "Читать подробнее";
    toggleBtn.setAttribute("aria-expanded", String(state.open));
    toggleBtn.disabled = state.status === "loading";
    area.hidden = !state.open;

    const messages = {
        loading: "Загрузка комментариев…",
        error: "Не удалось загрузить комментарии.",
        empty: "Комментариев пока нет.",
        idle: "",
        loaded: ""
    };
    info.textContent = messages[state.status];
    info.hidden = info.textContent === "";
    retry.hidden = state.status !== "error";

    list.replaceChildren(...(state.status === "loaded" ? state.comments.map(createCommentItem) : []));
}

function createCommentItem(comment) {
    const item = document.createElement("li");
    const author = document.createElement("strong");
    author.textContent = comment.name;
    const text = document.createElement("p");
    text.textContent = comment.body;
    item.append(author, text);
    return item;
}

function refreshComments(postId) {
    const card = blogList.querySelector('[data-post-id="' + postId + '"]');
    if (card) {
        updateCommentsView(card, postId);
    }
}

async function loadComments(postId) {
    const state = getState(postId);
    if (state.status === "loading") {
        return;                                      // запрос по этому посту уже идёт
    }
    state.status = "loading";
    refreshComments(postId);
    try {
        const data = await requestJSON(API_URL + "/posts/" + postId + "/comments");
        if (!Array.isArray(data)) {
            throw new Error("Некорректный ответ сервера");
        }
        state.comments = data;
        state.status = data.length === 0 ? "empty" : "loaded";
    } catch (error) {
        console.error("Комментарии поста " + postId + ":", error);
        state.status = "error";                      // ошибка только в этой карточке, блог остаётся
    }
    refreshComments(postId);
}

function toggleComments(postId) {
    const state = getState(postId);
    if (state.status === "loading") {
        return;
    }
    state.open = !state.open;
    if (state.open && (state.status === "idle" || state.status === "error")) {
        loadComments(postId);                        // статус станет "loading" сразу
    }
    refreshComments(postId);
}

/* ---------- загрузка блога ---------- */
export async function loadBlog() {
    if (loading) {
        return;
    }
    loading = true;
    showBlogState("loading", "Загрузка постов…");
    try {
        const [loadedPosts, loadedUsers] = await Promise.all([
            requestJSON(API_URL + "/posts"),
            requestJSON(API_URL + "/users")
        ]);
        if (!Array.isArray(loadedPosts) || !Array.isArray(loadedUsers)) {
            throw new Error("Некорректный ответ сервера");
        }
        posts = loadedPosts;
        users = loadedUsers;
        limit = PAGE_SIZE;
        fillAuthors();
        renderBlog();
    } catch (error) {
        console.error("Не удалось загрузить блог:", error);
        showBlogState("error", "Не удалось загрузить блог (" + error.message + "). Повторите попытку.");
    } finally {
        loading = false;
        blogRetry.disabled = false;
    }
}

export function initBlog() {
    if (bound) {
        return;
    }
    bound = true;

    blogSearch.addEventListener("input", () => {
        query = blogSearch.value;
        limit = PAGE_SIZE;
        renderBlog();
    });
    blogAuthor.addEventListener("change", () => {
        authorId = blogAuthor.value;
        limit = PAGE_SIZE;
        renderBlog();
    });
    blogMore.addEventListener("click", () => {
        limit += PAGE_SIZE;
        renderBlog();
    });
    blogRetry.addEventListener("click", loadBlog);
}
