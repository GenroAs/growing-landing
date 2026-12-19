import { API_URL, requestJSON } from "./api.js";

const POSTS = API_URL + "/posts";
const JSON_HEADERS = { "Content-Type": "application/json; charset=UTF-8" };

async function call(label, url, options) {
    const response = await fetch(url, options);
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;      
    const result = { label, method: options?.method ?? "GET", url, status: response.status, ok: response.ok, data };
    console.log(label, result.status, data);
    if (!response.ok) {
        throw Object.assign(new Error("HTTP " + response.status), { result });
    }
    return result;
}

export function getPost(id = 1) {
    return call("GET /posts/" + id, POSTS + "/" + id);
}

export function createPost() {
    return call("POST /posts", POSTS, {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ title: "Мой пост", body: "Текст поста", userId: 1 })
    });
}

export function replacePost(id = 1) {
    return call("PUT /posts/" + id, POSTS + "/" + id, {
        method: "PUT",
        headers: JSON_HEADERS,
        body: JSON.stringify({ id, title: "Новый заголовок", body: "Новый текст", userId: 1 })
    });
}

export function patchPost(id = 1) {
    return call("PATCH /posts/" + id, POSTS + "/" + id, {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ title: "Только заголовок" })
    });
}

export function deletePost(id = 1) {
    return call("DELETE /posts/" + id, POSTS + "/" + id, { method: "DELETE" });
}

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
