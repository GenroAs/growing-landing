/* Точка входа (лаба 15, задание 12). Подключена в index.html как type="module". */
import { initTheme } from "./theme.js";
import { initFAQ } from "./faq.js";
import { initForm } from "./form.js";
import { initProfile } from "./profile.js";
import { initProjects } from "./projects.js";
import { initReviews } from "./reviews.js";
import { initContent, reload } from "./content.js";
import { initBlog, loadBlog } from "./blog.js";
import { countVisit } from "./storage.js";

async function init() {
    // 1. Локальная интерактивность — не зависит от сети.
    initTheme();
    initFAQ();
    initForm();                 // один раз: вешает обработчики и восстанавливает черновик
    initProfile();
    countVisit();

    // 2. Подписки на события (один раз); фильтры восстанавливаются до первой отрисовки.
    initProjects();
    initReviews();
    initContent();
    initBlog();

    // 3. Загрузка данных. allSettled: ошибка Blog не мешает локальным разделам, и наоборот.
    await Promise.allSettled([reload(), loadBlog()]);
}

init();
