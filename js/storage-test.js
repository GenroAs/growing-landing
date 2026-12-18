
const SITE_KEYS = ["theme", "filters", "favorites", "draft"];   // рабочие ключи Growing Landing

const logEl = document.querySelector("#log");
const keysEl = document.querySelector("#keys");
document.querySelector("#origin").textContent = location.origin;

function show(text) {
    logEl.textContent = text;
    renderKeys();
}

function renderKeys() {
    keysEl.textContent = "";
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        const item = document.createElement("li");
        item.textContent = key + " = " + localStorage.getItem(key);
        keysEl.appendChild(item);
    }
    if (localStorage.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = "(пусто)";
        keysEl.appendChild(empty);
    }
}

document.querySelector("#btn-set").addEventListener("click", () => {
    localStorage.setItem("demo", "42");
    show('setItem("demo", "42") — значение сохранено (оно всегда строка)');
});

document.querySelector("#btn-get").addEventListener("click", () => {
    show('getItem("demo") → ' + JSON.stringify(localStorage.getItem("demo")));
});

document.querySelector("#btn-missing").addEventListener("click", () => {
    show('getItem("missing") → ' + localStorage.getItem("missing") + " (отсутствующий ключ даёт null)");
});

document.querySelector("#btn-key").addEventListener("click", () => {
    show("key(0) → " + JSON.stringify(localStorage.key(0)) + " (имя ключа с индексом 0 или null)");
});

document.querySelector("#btn-length").addEventListener("click", () => {
    show("length → " + localStorage.length);
});

document.querySelector("#btn-remove").addEventListener("click", () => {
    localStorage.removeItem("demo");
    show('removeItem("demo") — ключ удалён, getItem теперь даёт ' + localStorage.getItem("demo"));
});

document.querySelector("#btn-clear").addEventListener("click", () => {
    const siteKeys = SITE_KEYS.filter(key => localStorage.getItem(key) !== null);
    if (siteKeys.length > 0) {
        // Защита рабочих настроек: на origin сайта clear() не выполняем
        show("clear() НЕ выполнен: в хранилище есть рабочие ключи сайта (" + siteKeys.join(", ") +
            "). Откройте страницу на отдельном origin, например 127.0.0.1 вместо localhost.");
        return;
    }
    localStorage.clear();
    show("clear() выполнен: удалены все ключи этого origin, length → " + localStorage.length);
});

renderKeys();
