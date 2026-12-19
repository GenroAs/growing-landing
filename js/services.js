/* Карточки услуг. Данные приходят из data/services.json через setServices(). */
import { orderService } from "./form.js";

let services = [];

function createServiceCard(service, index) {
    const card = document.createElement("article");
    card.classList.add("service-card");

    const icon = document.createElement("span");
    icon.classList.add("service-icon");
    icon.textContent = service.icon;

    const number = document.createElement("span");
    number.classList.add("card-number");
    number.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("h3");
    title.textContent = service.title;

    const description = document.createElement("p");
    description.textContent = service.description;

    const arrow = document.createElement("span");
    arrow.classList.add("card-arrow");
    arrow.textContent = "↗";

    const orderBtn = document.createElement("button");
    orderBtn.type = "button";
    orderBtn.classList.add("service-order");
    orderBtn.textContent = "Заказать";
    orderBtn.dataset.service = service.value;
    orderBtn.setAttribute("aria-label", "Заказать услугу: " + service.title);
    orderBtn.addEventListener("click", () => orderService(orderBtn.dataset.service));

    card.append(icon, number, title, description, orderBtn, arrow);
    return card;
}

export function renderServices() {
    const container = document.querySelector("#services-list");
    container.replaceChildren(...services.map(createServiceCard));
}

export function setServices(data) {
    services = data;
    renderServices();
}
