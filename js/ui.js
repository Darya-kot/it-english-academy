import { words, categories } from "./data.js";
import {
    getLearnedWords,
    toggleLearnedWord
} from "./storage.js";

const dictionaryList = document.querySelector("#dictionary-list");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const wordsCount = document.querySelector("#words-count");
const learnedCount = document.querySelector("#learned-count");


function createCategoryOptions() {
    categories.forEach(category => {
        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        categoryFilter.append(option);
    });
}

function updateDictionary() {
    const search = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const learnedWords = getLearnedWords();
    const filteredWords = words.filter(word => {
        const matchesSearch =
            word.word.toLowerCase().includes(search) ||
            word.translation.toLowerCase().includes(search);
        const matchesCategory =
            selectedCategory === "all" ||
            word.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    dictionaryList.replaceChildren();

    filteredWords.forEach(word => {
        const isLearned = learnedWords.includes(word.id);
        const card = document.createElement("article");
        card.className = "word-card";
        const category = document.createElement("span");
        category.className = "word-category";
        category.textContent = word.category;
        const title = document.createElement("h3");
        title.textContent = word.word;
        const translation = document.createElement("p");
        translation.className = "word-translation";
        translation.textContent = word.translation;
        const example = document.createElement("p");
        example.className = "word-example";
        example.textContent = word.example;
        const button = document.createElement("button");
        button.className = isLearned
            ? "learned-button"
            : "learn-button";

        button.textContent = isLearned
            ? "✓ Изучено"
            : "Отметить изученным";

        button.addEventListener("click", () => {
            toggleLearnedWord(word.id);
            updateDictionary();
            document.dispatchEvent(new Event("progressUpdated"));
        });

        card.append(category, title, translation, example, button);
        dictionaryList.append(card);
    });
    wordsCount.textContent = `Найдено слов: ${filteredWords.length}`;
    learnedCount.textContent = `Изучено: ${learnedWords.length}`;
}

export function initDictionary() {
    createCategoryOptions();
    searchInput.addEventListener("input", updateDictionary);
    categoryFilter.addEventListener("change", updateDictionary);

    updateDictionary();
}