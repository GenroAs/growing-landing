/* Лаба 15, задание 03. Единственное место, где используется fetch(). */
export const API_URL = "https://jsonplaceholder.typicode.com";

// Универсальный запрос: проверяет статус и возвращает уже разобранный JSON.
export async function requestJSON(url, options) {
    const response = await fetch(url, options);

    // fetch() НЕ бросает ошибку на 404/500 — статус проверяем сами.
    if (!response.ok) {
        throw new Error("HTTP " + response.status);
    }
    // 204 No Content — тела нет, response.json() упал бы с ошибкой.
    if (response.status === 204) {
        return null;
    }
    return response.json();
}

// Локальные данные из папки data/. Путь считается от index.html (страницы), не от api.js.
export function loadJSON(file) {
    return requestJSON("./data/" + file);
}
