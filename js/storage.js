/* Работа с Web Storage (лаба 14): безопасное чтение JSON и счётчик загрузок. */
export function readJSON(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
    } catch (error) {
        console.warn("Повреждённый JSON в localStorage, ключ:", key);
        return fallback;
    }
}

export function countVisit() {
    const storedVisits = Number(sessionStorage.getItem("visits") ?? 0);
    const visits = (Number.isFinite(storedVisits) ? storedVisits : 0) + 1;
    sessionStorage.setItem("visits", String(visits));
    document.querySelector("#visit-counter").textContent = "Загрузок в этой вкладке: " + visits;
}
