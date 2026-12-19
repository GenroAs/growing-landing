/* Лаба 15, задания 04–07. Загрузка projects/services/reviews из data/*.json,
   состояния интерфейса Loading / Error / Empty / Success и кнопка «Повторить». */
import { loadJSON } from "./api.js";
import { setProjects } from "./projects.js";
import { setServices } from "./services.js";
import { setReviews } from "./reviews.js";

const statusEl = document.querySelector("#content-status");
const retryBtn = document.querySelector("#retry");

// Контейнеры, которые зависят от загруженных данных.
const containers = {
    projects: document.querySelector("#projects-content"),
    services: document.querySelector("#services-list"),
    reviews: document.querySelector("#reviews-slider")
};

let loading = false;                 // защита от повторных одновременных запросов
let retryBound = false;

// Показывает одно из состояний: "loading" | "error" | "empty" | "success".
function showState(state, message = "") {
    statusEl.dataset.state = state;
    statusEl.textContent = message;                  // только textContent
    statusEl.hidden = state === "success";
    retryBtn.hidden = state !== "error";
    retryBtn.disabled = state === "loading";
    document.querySelector("#content-region").setAttribute("aria-busy", String(state === "loading"));

    // На загрузке и ошибке старые карточки скрываем.
    const showContainers = state === "success" || state === "empty";
    for (const container of Object.values(containers)) {
        container.hidden = !showContainers;
    }
}

// Применяет загруженные данные. Пустой массив — это НЕ ошибка, а состояние Empty.
function renderContent({ projects, services, reviews }) {
    setProjects(projects);
    setServices(services);
    setReviews(reviews);

    const emptyParts = [];
    if (projects.length === 0) emptyParts.push("проекты");
    if (services.length === 0) emptyParts.push("услуги");
    if (reviews.length === 0) emptyParts.push("отзывы");

    if (emptyParts.length > 0) {
        showState("empty", "Пока нет данных: " + emptyParts.join(", ") + ".");
        containers.services.hidden = services.length === 0;
        containers.reviews.hidden = reviews.length === 0;
        // контейнер проектов остаётся видимым: там своё сообщение «Список проектов пока пуст»
    } else {
        showState("success");
    }
}

function checkArray(name, value) {
    if (!Array.isArray(value)) {
        throw new Error("Файл " + name + " должен содержать массив");
    }
    return value;
}

export async function reload() {
    if (loading) {
        return;                                      // запрос уже идёт — второй не отправляем
    }
    loading = true;
    showState("loading", "Загрузка данных…");
    try {
        const [projects, services, reviews] = await Promise.all([
            loadJSON("projects.json"),
            loadJSON("services.json"),
            loadJSON("reviews.json")
        ]);
        renderContent({
            projects: checkArray("projects.json", projects),
            services: checkArray("services.json", services),
            reviews: checkArray("reviews.json", reviews)
        });
    } catch (error) {
        console.error("Не удалось загрузить данные:", error);
        showState("error", "Не удалось загрузить данные (" + error.message + "). Проверьте соединение и повторите попытку.");
    } finally {
        loading = false;
        retryBtn.disabled = false;
    }
}

// Один обработчик на кнопку «Повторить», создаётся один раз.
export function initContent() {
    if (retryBound) {
        return;
    }
    retryBound = true;
    retryBtn.addEventListener("click", reload);
}
