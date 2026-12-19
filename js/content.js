import { loadJSON } from "./api.js";
import { setProjects } from "./projects.js";
import { setServices } from "./services.js";
import { setReviews } from "./reviews.js";

const statusEl = document.querySelector("#content-status");
const retryBtn = document.querySelector("#retry");


const containers = {
    projects: document.querySelector("#projects-content"),
    services: document.querySelector("#services-list"),
    reviews: document.querySelector("#reviews-slider")
};

let loading = false;                 
let retryBound = false;

function showState(state, message = "") {
    statusEl.dataset.state = state;
    statusEl.textContent = message;                  
    statusEl.hidden = state === "success";
    retryBtn.hidden = state !== "error";
    retryBtn.disabled = state === "loading";
    document.querySelector("#content-region").setAttribute("aria-busy", String(state === "loading"));

    const showContainers = state === "success" || state === "empty";
    for (const container of Object.values(containers)) {
        container.hidden = !showContainers;
    }
}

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
        return;                                      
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

export function initContent() {
    if (retryBound) {
        return;
    }
    retryBound = true;
    retryBtn.addEventListener("click", reload);
}
