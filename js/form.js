/* Форма обратной связи (лабы 13–14): валидация, маска телефона, черновик, имитация отправки. */
const contactForm = document.querySelector("#contact-form");
const nameInput = document.querySelector("#contact-name");
const emailInput = document.querySelector("#contact-email");
const phoneInput = document.querySelector("#contact-phone");
const serviceSelect = document.querySelector("#contact-service");
const messageInput = document.querySelector("#contact-message");
const agreementInput = document.querySelector("#contact-agreement");

const nameError = document.querySelector("#name-error");
const emailError = document.querySelector("#email-error");
const phoneError = document.querySelector("#phone-error");
const serviceError = document.querySelector("#service-error");
const messageError = document.querySelector("#message-error");
const agreementError = document.querySelector("#agreement-error");
const messageCounter = document.querySelector("#message-counter");
const formStatus = document.querySelector("#form-status");      
const statusSpinner = formStatus.querySelector(".spinner");
const statusText = document.querySelector("#status-text");
const sendBtn = document.querySelector("#send-btn");


const nameRe = /^[A-Za-zА-Яа-яЁёүҮөӨҢң\s-]+$/u;       
const emailRe = /^[\w.-]+@[\w.-]+\.[a-z]{2,}$/i;           
const phoneRe = /^\+996\d{9}$/;                     
const MESSAGE_MAX = 500;

function showResult(input, error, message) {
    error.textContent = message;
    input.classList.toggle("invalid", message !== "");
    input.classList.toggle("valid", message === "");
    input.setAttribute("aria-invalid", String(message !== ""));
    return message === "";                                    
}
function validateName() {
    const value = nameInput.value.trim();
    let message = "";
    if (value === "") {
        message = "Введите имя";
    } else if (value.length < 2 || value.length > 50) {
        message = "Имя должно содержать от 2 до 50 символов";
    } else if (!nameRe.test(value)) {
        message = "Имя может содержать только буквы, пробел и дефис";
    }
    return showResult(nameInput, nameError, message);
}

function validateEmail() {
    const value = emailInput.value.trim();
    let message = "";
    if (value === "") {
        message = "Введите email";
    } else if (!emailRe.test(value)) {
        message = "Введите корректный email, например student@example.com";
    }
    return showResult(emailInput, emailError, message);
}
function validatePhone() {
    const phone = phoneInput.value.trim().replace(/[\s()-]/g, "");   
    let message = "";
    if (phone === "") {
        message = "Введите номер телефона";
    } else if (!phoneRe.test(phone)) {
        message = "Введите номер в формате +996 (700) 123-456";
    }
    return showResult(phoneInput, phoneError, message);
}
function formatPhone(value) {
    let digits = value.replace(/\D/g, "");                    
    if (digits.startsWith("996")) {
        digits = digits.slice(3);                             
    }
    if (digits.startsWith("0")) {
        digits = digits.slice(1);                             
    }
    digits = digits.slice(0, 9);                             
    if (digits === "") {
        return "";                                           
    }
    let result = `+996 (${digits.slice(0, 3)}`;
    if (digits.length > 3) result += `) ${digits.slice(3, 6)}`;
    if (digits.length > 6) result += `-${digits.slice(6, 9)}`;
    return result;
}


function validateService() {
    const message = serviceSelect.value === "" ? "Выберите услугу" : "";
    return showResult(serviceSelect, serviceError, message);
}

function validateMessage() {
    const length = messageInput.value.trim().length;
    let message = "";
    if (length < 10) {
        message = "Сообщение должно содержать минимум 10 символов (сейчас " + length + ")";
    } else if (length > MESSAGE_MAX) {
        message = "Сообщение не должно быть длиннее " + MESSAGE_MAX + " символов";
    }
    return showResult(messageInput, messageError, message);
}

function validateAgreement() {
    const message = agreementInput.checked ? "" : "Необходимо согласие на обработку данных";
    return showResult(agreementInput, agreementError, message);
}

function updateMessageCounter() {
    messageCounter.textContent = messageInput.value.length + " / " + MESSAGE_MAX;   
}


function clearFormState() {
    const fields = [nameInput, emailInput, phoneInput, serviceSelect, messageInput, agreementInput];
    const errors = [nameError, emailError, phoneError, serviceError, messageError, agreementError];
    fields.forEach(field => {
        field.classList.remove("invalid", "valid");
        field.removeAttribute("aria-invalid");
    });
    errors.forEach(error => {
        error.textContent = "";
    });
    updateMessageCounter();                                 
}

function setState(type, message = "") {
    formStatus.classList.remove("loading", "success", "error");
    formStatus.classList.add(type);
    formStatus.hidden = false;
    statusSpinner.hidden = type !== "loading";            
    statusText.textContent = message;
    sendBtn.disabled = type === "loading";               
    contactForm.setAttribute("aria-busy", String(type === "loading"));
}

const FORM_SUCCESS_CHANCE = 0.7;      

function sendForm(success = true) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (success) {
                resolve("Заявка принята!");
            } else {
                reject(new Error("Ошибка отправки"));
            }
        }, 2000);
    });
}

let sending = false;

export function initForm() {
    phoneInput.addEventListener("input", () => {
        phoneInput.value = formatPhone(phoneInput.value);
    });

    messageInput.addEventListener("input", () => {
        updateMessageCounter();
        if (messageInput.value === "") {
            localStorage.removeItem("draft");               
        } else {
            localStorage.setItem("draft", messageInput.value);   
        }
    });

    const textFields = [
        { input: nameInput, validate: validateName },
        { input: emailInput, validate: validateEmail },
        { input: phoneInput, validate: validatePhone },
        { input: messageInput, validate: validateMessage }
    ];
    textFields.forEach(({ input, validate }) => {
        input.addEventListener("blur", validate);                
        input.addEventListener("input", () => {
            if (input.classList.contains("invalid")) {
                validate();                                       
            }
        });
    });
    serviceSelect.addEventListener("change", validateService);
    agreementInput.addEventListener("change", validateAgreement);

    contactForm.addEventListener("submit", async event => {
        event.preventDefault();
        if (sending) {
            return;                                           
        }
        const checks = [validateName(), validateEmail(), validatePhone(),
            validateService(), validateMessage(), validateAgreement()];
        if (!checks.every(Boolean)) {
            const firstInvalid = contactForm.querySelector(".invalid");
            if (firstInvalid) {
                firstInvalid.focus();                         
            }
            setState("error", "Проверьте форму: исправьте отмеченные поля.");
            return;
        }

        const data = Object.fromEntries(new FormData(contactForm));   
        console.log("Данные формы (обработаны локально, без сервера):", data);

        sending = true;
        setState("loading", "Отправляем...");
        try {
            const result = await sendForm(Math.random() < FORM_SUCCESS_CHANCE);
            contactForm.reset();                              
            clearFormState();                                 
            localStorage.removeItem("draft");                 
            setState("success", "Спасибо, " + data.name.trim() + "! " + result);
        } catch (err) {
            setState("error", err.message + ". Данные сохранены, попробуйте ещё раз.");   
        } finally {
            sending = false;
            sendBtn.disabled = false;                         
        }
    });


    // восстановление черновика сообщения (лаба 14)
    messageInput.value = (localStorage.getItem("draft") ?? "").slice(0, MESSAGE_MAX);
    updateMessageCounter();
}

export function orderService(value) {
    serviceSelect.value = value;                              
    validateService();                                        
    contactForm.scrollIntoView({ behavior: "smooth", block: "center" });
    nameInput.focus({ preventScroll: true });                 
}

