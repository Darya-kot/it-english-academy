import { initDictionary } from "./ui.js";
import { initQuizzes } from "./quiz.js";
import { initGame } from "./game.js";
import {
    getLearnedWords,
    getQuizResults,
    resetProgress
} from "./storage.js";
const navigationButtons = document.querySelectorAll("[data-section]");
const sections = document.querySelectorAll(".page-section");

const statLearned = document.querySelector("#stat-learned");
const statTests = document.querySelector("#stat-tests");
const statAverage = document.querySelector("#stat-average");
const resultsList = document.querySelector("#results-list");

const resetButton = document.querySelector("#reset-progress");

function showSection(sectionId) {
    sections.forEach(section => {
        section.classList.toggle(
            "active",
            section.id === sectionId
        );
    });

    document.querySelectorAll(".nav-link").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.section === sectionId
        );
    });
    updateProgress();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateProgress() {
    const learnedWords = getLearnedWords();
    const results = getQuizResults();
    statLearned.textContent = learnedWords.length;
    statTests.textContent = results.length;
    if (results.length === 0) {
        statAverage.textContent = "0%";
    } else {
        const totalCorrect = results.reduce(
            (sum, result) => sum + result.score,
            0
        );
        const totalQuestions = results.reduce(
            (sum, result) => sum + result.total,
            0
        );
        const average = Math.round(
            (totalCorrect / totalQuestions) * 100
        );

        statAverage.textContent = `${average}%`;
    }

    resultsList.replaceChildren();
    if (results.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Пока нет пройденных тестов";
        resultsList.append(emptyMessage);
        return;
    }
    [...results].reverse().forEach(result => {
        const item = document.createElement("div");
        item.className = "result-item";
        const name = document.createElement("strong");
        name.textContent = result.title;
        const score = document.createElement("span");
        score.textContent = `${result.score} из ${result.total}`;
        const date = document.createElement("small");
        date.textContent = result.date;
        item.append(name, score, date);
        resultsList.append(item);
    });
}

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.section);
    });
});

resetButton.addEventListener("click", () => {
    const confirmed = confirm(
        "Ты действительно хочешь удалить весь свой прогресс?"
    );
    if (confirmed) {
        resetProgress();
        updateProgress();

        document.dispatchEvent(new Event("progressUpdated"));
    }
});
document.addEventListener("progressUpdated", updateProgress);


initDictionary();
initQuizzes();
updateProgress();
initGame();