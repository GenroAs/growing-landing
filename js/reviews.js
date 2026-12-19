/* Слайдер отзывов. Данные приходят из data/reviews.json через setReviews(). */
let reviews = [];
let currentIndex = 0;
let intervalId = null;

const reviewText = document.querySelector("#review-text");
const reviewAuthor = document.querySelector("#review-author");
const reviewStars = document.querySelector(".review-stars");
const reviewCounter = document.querySelector("#review-counter");
const reviewAvatar = document.querySelector(".review-avatar");
const prevReviewBtn = document.querySelector("#prev-review");
const nextReviewBtn = document.querySelector("#next-review");
const slider = document.querySelector("#reviews-slider");

function renderSlide() {
    if (reviews.length === 0) {
        return;                                  // нечего показывать (Empty обрабатывает content.js)
    }
    const review = reviews[currentIndex];
    reviewText.textContent = review.text;
    reviewAuthor.textContent = review.author;
    reviewAvatar.textContent = review.initials;
    reviewStars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
    reviewStars.setAttribute("aria-label", "Оценка: " + review.rating + " из 5");
    reviewCounter.textContent =
        String(currentIndex + 1).padStart(2, "0") + " / " + String(reviews.length).padStart(2, "0");
}

function nextSlide() {
    if (reviews.length === 0) return;
    currentIndex = (currentIndex + 1) % reviews.length;
    renderSlide();
}

function prevSlide() {
    if (reviews.length === 0) return;
    currentIndex = (currentIndex - 1 + reviews.length) % reviews.length;
    renderSlide();
}

function startSlider() {
    if (intervalId !== null || reviews.length < 2) {
        return;                                  // не дублируем таймер и не запускаем на пустом массиве
    }
    intervalId = setInterval(nextSlide, 5000);
}

function stopSlider() {
    clearInterval(intervalId);
    intervalId = null;
}

export function setReviews(data) {
    stopSlider();
    reviews = data;
    currentIndex = 0;
    renderSlide();
    startSlider();                               // запуск только после получения данных
}

export function initReviews() {
    nextReviewBtn.addEventListener("click", nextSlide);
    prevReviewBtn.addEventListener("click", prevSlide);
    slider.addEventListener("mouseenter", stopSlider);
    slider.addEventListener("mouseleave", startSlider);
    slider.addEventListener("focusin", stopSlider);
    slider.addEventListener("focusout", startSlider);
}
