import { words } from "./data.js";

const QUESTIONS_PER_ROUND = 10;
const gameContainer = document.querySelector("#game-container");



let questions = [];
let currentQuestion = 0;
let score = 0;
let streak = 0;
let mistakes = [];
let answered = false;


//рандом для слов
function shuffle(array) {
    return [...array].sort(() => Math.random() - 0.5);
}





function createElement(tag, className, text = "") {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    element.textContent = text;
    return element;
}

function createButton(text, className, onClick) {
    const button = createElement("button", className, text);
    button.type = "button";
    button.addEventListener("click", onClick);

    return button;
}
function startGame(wordList = shuffle(words).slice(0, QUESTIONS_PER_ROUND)) {
    if (!gameContainer || words.length < 4) {
        return;
    }
    questions = shuffle(wordList);
    currentQuestion = 0;
    score = 0;
    streak = 0;
    mistakes = [];
    renderQuestion();
}
function createAnswers(correctWord) {
    const otherWords = words.filter(word =>
        word.id !== correctWord.id &&
        word.translation !== correctWord.translation
    );
    const wrongAnswers = shuffle(otherWords).slice(0, 3);
    return shuffle([correctWord, ...wrongAnswers]);
}
function renderQuestion() {
    answered = false;
    const word = questions[currentQuestion];
    const answers = createAnswers(word);
    gameContainer.replaceChildren();
    const top = createElement("div", "game-top");
    const questionNumber = createElement(
        "span",
        "game-question-number",
        `Вопрос ${currentQuestion + 1} из ${questions.length}`
    );

    const scoreLabel = createElement(
        "span",
        "game-score",
        `${score} баллов`
    );
    top.append(questionNumber, scoreLabel);

    const progress = createElement("div", "game-progress");
    const progressFill = createElement("div", "game-progress-fill");
    progressFill.style.width =
        `${(currentQuestion / questions.length) * 100}%`;
    progress.append(progressFill);

    const card = createElement("div", "game-word-card");
    const category = createElement("p", "game-category", word.category);
    const instruction = createElement(
        "p",
        "game-instruction",
        "Выбери правильный перевод"
    );
    const wordTitle = createElement("h2", "game-word", word.word);
    card.append(category, instruction, wordTitle);

    const answersBlock = createElement("div", "game-answers");

    answers.forEach((answer, index) => {
        const button = createButton(
            `${index + 1}. ${answer.translation}`,
            "game-answer",
            () => checkAnswer(button, answer, word, answersBlock, feedback)
        );

        answersBlock.append(button);
    });

    const feedback = createElement("div", "game-feedback");
    const bottom = createElement("div", "game-bottom");
    const streakLabel = createElement(
        "span",
        "game-streak",
        `Серия: ${streak}`
    );
    bottom.append(streakLabel);
    gameContainer.append(
        top,
        progress,
        card,
        answersBlock,
        feedback,
        bottom
    );
}

function checkAnswer(button, selectedWord, correctWord, answersBlock, feedback) {
    if (answered) {
        return;
    }
    answered = true;
    const answerButtons = answersBlock.querySelectorAll("button");
    answerButtons.forEach(answerButton => {
        answerButton.disabled = true;
    });
    if (selectedWord.id === correctWord.id) {
        score++;
        streak++;
        button.classList.add("correct-answer");
        feedback.textContent = "Отлично! Правильный ответ 🎉";
        feedback.className = "game-feedback correct-feedback";
    } else {
        streak = 0;
        button.classList.add("wrong-answer");
        feedback.textContent =
            `Правильный ответ: ${correctWord.translation}`;
        feedback.className = "game-feedback wrong-feedback";

        const correctButton = Array.from(answerButtons).find(
            answerButton =>
                answerButton.textContent.includes(correctWord.translation)
        );
        if (correctButton) {
            correctButton.classList.add("correct-answer");
        }
        mistakes.push(correctWord);
    }

    const bottom = gameContainer.querySelector(".game-bottom");

    bottom.replaceChildren(
        createElement("span", "game-streak", `Серия: ${streak}`),
        createButton(
            currentQuestion === questions.length - 1
                ? "Посмотреть результат"
                : "Следующее слово →",
            "game-next-button",
            nextQuestion
        )
    );
}
function nextQuestion() {
    currentQuestion++;
    if (currentQuestion < questions.length) {
        renderQuestion();
    } else {
        showResult();
    }
}
function showResult() {
    gameContainer.replaceChildren();
    const resultCard = createElement("div", "game-result");
    const title = createElement("h2", "", "Раунд завершён! 🎉");
    const result = createElement(
        "p",
        "game-result-score",
        `Ты ответил правильно на ${score} из ${questions.length} вопросов`
    );
    const percentage = Math.round((score / questions.length) * 100);
    const message = createElement(
        "p",
        "game-result-message",
        percentage >= 80
            ? "Отличный результат!"
            : percentage >= 50
                ? "Хорошая работа! Продолжай тренироваться."
                : "Не переживай, вдохни и выдохни! Повтори слова и попробуй ещё раз."
    );
    resultCard.append(title, result, message);

    const retryButton = createButton(
        "Играть ещё раз",
        "game-start-button",
        () => startGame()
    );
    resultCard.append(retryButton);
    if (mistakes.length > 0) {
        const repeatButton = createButton(
            `Повторить ошибки (${mistakes.length})`,
            "game-repeat-button",
            () => startGame(mistakes)
        );
        resultCard.append(repeatButton);
    }
    gameContainer.append(resultCard);
}
function renderStartScreen() {
    if (!gameContainer) {
        return;
    }
    gameContainer.replaceChildren();

    const card = createElement("div", "game-start-card");
    const title = createElement("h2", "", "IT Word Quest");
    const description = createElement(
        "p",
        "game-description",
        "Проверь свои знания IT-английского! Отвечай на вопросы, собирай баллы и открывай новые слова."
    );
    const rules = createElement(
        "p",
        "game-rules",
        "10 вопросов · 4 варианта ответа · Без ограничения по времени"
    );
    const startButton = createButton(
        "Начать игру",
        "game-start-button",
        () => startGame()
    );
    card.append(title, description, rules, startButton);
    gameContainer.append(card);
}

export function initGame() {
    if (!gameContainer) {
        return;
    }
    renderStartScreen();
}