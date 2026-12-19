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
    initTheme();
    initFAQ();
    initForm();                
    initProfile();
    countVisit();
    initProjects();
    initReviews();
    initContent();
    initBlog();
    await Promise.allSettled([reload(), loadBlog()]);
}

init();
