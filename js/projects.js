/* Портфолио: поиск, фильтры, сортировка, «Показать ещё», избранное.
   Данные приходят из data/projects.json через setProjects(). */
import { readJSON } from "./storage.js";

let projects = [];                    // единственный массив проектов
let category = "all";
let technology = "all";
let sortBy = "default";
let query = "";
let limit = 4;
const PAGE_SIZE = 4;
let favorites = [];
let onlyFavorites = false;

const projectsList = document.querySelector("#projects-list");
const categoryButtons = document.querySelectorAll(".category");
const techSelect = document.querySelector("#tech");
const sortSelect = document.querySelector("#sort");
const countEl = document.querySelector("#count");
const emptyState = document.querySelector("#empty-state");
const showMoreBtn = document.querySelector("#show-more");
const searchInput = document.querySelector("#project-search");
const clearSearchBtn = document.querySelector("#clear-search");
const favoritesBtn = document.querySelector("#favorites-toggle");
const favoritesCountEl = document.querySelector("#favorites-count");
const emptyText = document.querySelector("#empty-text");

function createProjectCard(project) {
    const card = document.createElement("article");
    card.classList.add("project-card");

    const image = document.createElement("img");
    image.classList.add("project-image");
    image.src = project.image;
    image.alt = "Превью проекта " + project.title;
    image.loading = "lazy";

    const body = document.createElement("div");
    body.classList.add("project-body");

    const title = document.createElement("h3");
    title.textContent = project.title;

    const description = document.createElement("p");
    description.textContent = project.description;

    const tags = document.createElement("div");
    tags.classList.add("project-tags");
    project.technologies.forEach(tech => {
        const tag = document.createElement("span");
        tag.classList.add("project-tag");
        tag.textContent = tech;
        tags.appendChild(tag);
    });

    const info = document.createElement("div");
    info.classList.add("project-info");

    const rating = document.createElement("span");
    rating.classList.add("project-rating");
    rating.textContent = "★".repeat(project.rating) + "☆".repeat(5 - project.rating);
    rating.setAttribute("aria-label", "Рейтинг: " + project.rating + " из 5");

    const year = document.createElement("span");
    year.textContent = project.year;

    info.appendChild(rating);
    info.appendChild(year);

    body.appendChild(title);
    body.appendChild(description);
    body.appendChild(tags);
    body.appendChild(info);

    const isFavorite = favorites.includes(project.id);
    const heart = document.createElement("button");
    heart.type = "button";
    heart.classList.add("favorite-btn");
    heart.classList.toggle("is-active", isFavorite);
    heart.dataset.id = project.id;
    heart.textContent = isFavorite ? "♥" : "♡";
    heart.setAttribute("aria-pressed", String(isFavorite));
    heart.setAttribute("aria-label", "Избранное: " + project.title);
    heart.addEventListener("click", () => toggleFavorite(project.id));

    card.appendChild(image);
    card.appendChild(heart);
    card.appendChild(body);

    return card;
}

function renderProjects(list, limit = 4) {
    projectsList.textContent = "";    
    list.slice(0, limit).forEach(project => {
        projectsList.appendChild(createProjectCard(project));
    });
}

function searchProjects(list, query = "") {
    query = query.trim().toLowerCase();            
    return list.filter(project =>
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query) ||
        project.technologies.some(tech => tech.toLowerCase().includes(query))
    );                                             
}

function filterProjects(list, category = "all") {
    if (category === "all") {
        return list;
    }
    return list.filter(project => project.category === category);
}

function filterByTechnology(list, technology = "all") {
    if (technology === "all") {
        return list;
    }
    return list.filter(project => project.technologies.includes(technology));
}

function sortProjects(list, sortBy = "default") {
    const copy = [...list];                        
    if (sortBy === "title-asc") {
        copy.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "title-desc") {
        copy.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortBy === "rating") {
        copy.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "year") {
        copy.sort((a, b) => b.year - a.year);
    }
    return copy;                                
}

function updateCounter(count) {
    const shown = Math.min(count, limit);
    countEl.textContent =
        "Найдено: " + count + " из " + projects.length + " • Показано: " + shown;
}

function updateEmptyState(list) {
    if (projects.length === 0) {
        emptyText.textContent = "Список проектов пока пуст.";
    } else if (onlyFavorites && favorites.length === 0) {
        emptyText.textContent = "В избранном пока ничего нет. Нажмите ♡ на карточке проекта.";
    } else {
        emptyText.textContent = "По вашему запросу и выбранным фильтрам проектов нет. Измените поиск или фильтры.";
    }
    emptyState.classList.toggle("hidden", list.length > 0);        
    showMoreBtn.classList.toggle("hidden", limit >= list.length);  
}

function updateProjects() {
    let result = searchProjects(projects, query);         
    result = filterProjects(result, category);       
    result = filterByTechnology(result, technology);
    result = filterFavorites(result);                      
    result = sortProjects(result, sortBy);                
    renderProjects(result, limit);                        
    updateCounter(result.length);                       
    updateEmptyState(result);
    favoritesCountEl.textContent = favorites.length;       
}

function showMore() {
    limit = limit + PAGE_SIZE;
    updateProjects();
}

function saveFilters() {
    localStorage.setItem("filters", JSON.stringify({ category, technology, sortBy }));
}

function restoreFilters() {
    const saved = readJSON("filters", {});
    const categories = [...categoryButtons].map(button => button.dataset.category);
    const technologies = [...techSelect.options].map(option => option.value);
    const sorts = [...sortSelect.options].map(option => option.value);

    category = categories.includes(saved.category) ? saved.category : category;
    technology = technologies.includes(saved.technology) ? saved.technology : technology;
    sortBy = sorts.includes(saved.sortBy) ? saved.sortBy : sortBy;

    categoryButtons.forEach(button => {
        const isActive = button.dataset.category === category;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });
    techSelect.value = technology;
    sortSelect.value = sortBy;
}

function loadFavorites() {
    const ids = readJSON("favorites", []);
    if (!Array.isArray(ids)) {
        return [];
    }
    return ids.filter((id, index) => ids.indexOf(id) === index && projects.some(project => project.id === id));
}

function toggleFavorite(id) {
    if (favorites.includes(id)) {
        favorites = favorites.filter(item => item !== id);
    } else {
        favorites.push(id);
    }
    localStorage.setItem("favorites", JSON.stringify(favorites));
    updateProjects();
    const heart = projectsList.querySelector('.favorite-btn[data-id="' + id + '"]');
    if (heart) {
        heart.focus();
    }
}

function filterFavorites(items) {
    return onlyFavorites
        ? items.filter(project => favorites.includes(project.id))
        : items;
}

function debounce(fn, delay = 300) {
    let timerId;
    return (...args) => {
        clearTimeout(timerId);
        timerId = setTimeout(() => fn(...args), delay);
    };
}

// Вызывается из content.js после успешной загрузки data/projects.json.
export function setProjects(data) {
    projects = data;
    favorites = loadFavorites();        // избранное проверяем уже по загруженным ID
    limit = PAGE_SIZE;
    updateProjects();
}

// Подписки на события — один раз; фильтры восстанавливаются ДО первой отрисовки.
export function initProjects() {
    restoreFilters();

    categoryButtons.forEach(button => {
        button.addEventListener("click", () => {
            category = button.dataset.category;
            limit = PAGE_SIZE;
            categoryButtons.forEach(item => {
                const isActive = item === button;
                item.classList.toggle("active", isActive);
                item.setAttribute("aria-pressed", String(isActive));
            });
            saveFilters();
            updateProjects();
        });
    });

    techSelect.addEventListener("change", () => {
        technology = techSelect.value;
        limit = PAGE_SIZE;
        saveFilters();
        updateProjects();
    });

    sortSelect.addEventListener("change", () => {
        sortBy = sortSelect.value;
        limit = PAGE_SIZE;
        saveFilters();
        updateProjects();
    });

    showMoreBtn.addEventListener("click", showMore);

    const delayedUpdate = debounce(updateProjects, 300);

    searchInput.addEventListener("input", () => {
        query = searchInput.value;
        limit = PAGE_SIZE;
        delayedUpdate();
    });

    clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        query = "";
        limit = PAGE_SIZE;
        updateProjects();
        searchInput.focus();
    });

    favoritesBtn.addEventListener("click", () => {
        onlyFavorites = !onlyFavorites;
        favoritesBtn.classList.toggle("active", onlyFavorites);
        favoritesBtn.setAttribute("aria-pressed", String(onlyFavorites));
        limit = PAGE_SIZE;
        updateProjects();
    });
}
