import * as demo from "./rest-demo.js";

const output = document.querySelector("#rest-output");
const buttons = document.querySelectorAll("[data-action]");

const actions = {
    get: demo.getPost,
    post: demo.createPost,
    put: demo.replacePost,
    patch: demo.patchPost,
    delete: demo.deletePost,
    missing: demo.getMissingPost,
    all: demo.runAll
};

function print(value) {
    output.textContent = JSON.stringify(value, null, 2) + "\n\n" + output.textContent;   // textContent, не innerHTML
}

for (const button of buttons) {
    button.addEventListener("click", async () => {
        buttons.forEach(item => { item.disabled = true; });
        try {
            print(await actions[button.dataset.action]());
        } catch (error) {
            print({ error: error.message, details: error.result ?? null });
        } finally {
            buttons.forEach(item => { item.disabled = false; });
        }
    });
}

window.restDemo = demo;      // для экспериментов в консоли: restDemo.getPost(2)
