/* FAQ-аккордеон: одновременно открыт только один вопрос. */
function setFaqState(item, isOpen) {
    const button = item.querySelector(".faq-question");
    const icon = button.querySelector("span");
    item.classList.toggle("active", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
    icon.textContent = isOpen ? "−" : "＋";
}

function toggleFaq(button) {
    const item = button.closest(".faq-item");
    const wasOpen = item.classList.contains("active");
    for (const other of document.querySelectorAll(".faq-item")) {
        setFaqState(other, false);
    }
    if (!wasOpen) {
        setFaqState(item, true);
    }
}

export function initFAQ() {
    for (const question of document.querySelectorAll(".faq-question")) {
        question.addEventListener("click", () => toggleFaq(question));
    }
}
