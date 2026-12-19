/* Лаба 15, задание 08. Учебный модуль: методы HTTP на JSONPlaceholder.
   НЕ подключается к главной странице и не запускается при загрузке сайта —
   только вручную со страницы rest-demo.html или из консоли. */
import { API_URL, requestJSON } from "./api.js";

const POSTS = API_URL + "/posts";
const JSON_HEADERS = { "Content-Type": "application/json; charset=UTF-8" };

// Показывает статус, чтобы сверить его с вкладкой Network (Fetch/XHR).
async function call(label, url, options) {
    const response = await fetch(url, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;      // у 204 тела нет — json() бы упал
    const result = { label, method: options?.method ?? "GET", url, status: response.status, ok: response.ok, data };
    console.log(label, result.status, data);
    if (!response.ok) {
        throw Object.assign(new Error("HTTP " + response.status), { result });
    }
    return result;
}

// GET — получить ресурс (200)
export function getPost(id = 1) {
    return call("GET /posts/" + id, POSTS + "/" + id);
}

// POST — создать (201). JSON.stringify: fetch передаёт строку, а не объект.
export function createPost() {
    return call("POST /posts", POSTS, {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ title: "Мой пост", body: "Текст поста", userId: 1 })
    });
}

// PUT — заменить ресурс целиком (200)
export function replacePost(id = 1) {
    return call("PUT /posts/" + id, POSTS + "/" + id, {
        method: "PUT",
        headers: JSON_HEADERS,
        body: JSON.stringify({ id, title: "Новый заголовок", body: "Новый текст", userId: 1 })
    });
}

// PATCH — изменить часть полей (200)
export function patchPost(id = 1) {
    return call("PATCH /posts/" + id, POSTS + "/" + id, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ title: "Только заголовок" })
    });
}

// DELETE — удалить (200 с пустым объектом; в других API часто 204 без тела)
export function deletePost(id = 1) {
    return call("DELETE /posts/" + id, POSTS + "/" + id, { method: "DELETE" });
}

// Ошибка 404: fetch не бросает исключение, поэтому проверяем ok/status
export function getMissingPost() {
    return requestJSON(POSTS + "/99999").then(
        () => ({ label: "GET /posts/99999", status: 200 }),
        error => ({ label: "GET /posts/99999", error: error.message })
    );
}

export async function runAll() {
    const results = [];
    for (const step of [getPost, createPost, replacePost, patchPost, deletePost, getMissingPost]) {
        results.push(await step());
    }
    return results;
}
