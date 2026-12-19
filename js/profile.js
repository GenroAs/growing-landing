/* Данные разработчика (лабы 6–9): герой, «Обо мне», навыки, статистика. */
const developer = {
    name: "Ахилес",
    position: "JavaScript Developer",
    projectCount: 8,
    monthsLearning: 2,
    isAvailable: true,
    skills: ["HTML", "CSS", "JavaScript", "Git", "Figma"],
    contacts: {
        email: "adolf@example.com",
        phone: "+996999999999",
        city: "Бишкек",
        telegram: "@GenroAs"
    }
};

function createSkillTag(skill) {
    const span = document.createElement("span");
    span.classList.add("skill");
    span.textContent = skill;
    return span;
}

function renderSkills(skills) {
    const container = document.querySelector("#skills-list");
    container.replaceChildren();
    for (const skill of skills) {
        container.appendChild(createSkillTag(skill));
    }
}

export function initProfile() {
    document.querySelector("#developer-name").textContent = "Привет! Я " + developer.name + " 👋";
    document.querySelector("#developer-position").textContent = developer.position;
    document.querySelector("#developer-city").textContent = "Город: " + developer.contacts.city;
    document.querySelector("#developer-email").textContent = "Email: " + developer.contacts.email;
    document.querySelector("#stat-projects").textContent = developer.projectCount;
    document.querySelector("#stat-experience").textContent = developer.monthsLearning;
    document.querySelector("#stat-skills").textContent = developer.skills.length;
    document.querySelector("#skills-count").textContent = developer.skills.length;
    document.querySelector("#developer-availability").textContent = developer.isAvailable
        ? "Открыт к новым проектам"
        : "Сейчас не принимаю проекты";
    renderSkills(developer.skills);
}
