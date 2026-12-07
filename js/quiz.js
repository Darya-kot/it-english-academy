import { words, quizzes } from "./data.js";
import { saveQuizResult } from "./storage.js";

const quizList = document.querySelector("#quiz-list");
const quizContainer = document.querySelector("#quiz-container");
const quizResult = document.querySelector("#quiz-result");
const questionNumber = document.querySelector("#question-number");
const questionText = document.querySelector("#question-text");
const answerOptions = document.querySelector("#answer-options");
const answerFeedback = document.querySelector("#answer-feedback");
const quizProgress = document.querySelector("#quiz-progress");
const nextButton = document.querySelector("#next-question");
const backButton = document.querySelector("#back-to-quizzes");

let currentQuiz = null;
let questions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;

function shuffle(array) {
    const result = [...array];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}


function createQuestions(category) {
    const categoryWords = words.filter(word => word.category === category);

    return shuffle(categoryWords).slice(0, 10).map(word => {
        const wrongAnswers = shuffle(
            words.filter(item => item.id !== word.id)
        ).slice(0, 3);
        const options = shuffle([
            word,
            ...wrongAnswers
        ]);
        return {
            word,
            options
        };
    });
}


function showQuizList() {
    quizContainer.classList.add("hidden");
    quizResult.classList.add("hidden");
    quizList.classList.remove("hidden");
}


function createQuizCards() {
    quizList.replaceChildren();

    quizzes.forEach(quiz => {
        const card = document.createElement("article");
        card.className = "quiz-card";
        const number = document.createElement("span");
        number.className = "quiz-number";
        number.textContent = `Тест ${quiz.id}`;
        const title = document.createElement("h3");
        title.textContent = quiz.title;
        const description = document.createElement("p");
        description.textContent = quiz.description;
        const info = document.createElement("p");
        info.className = "quiz-info";
        info.textContent = "10 вопросов";
        const button = document.createElement("button");
        button.className = "primary-button";
        button.textContent = "Начать тест";
        button.addEventListener("click", () => {
            startQuiz(quiz);
        });
        card.append(number, title, description, info, button);
        quizList.append(card);
    });
}
function startQuiz(quiz) {
    currentQuiz = quiz;
    questions = createQuestions(quiz.category);
    currentQuestion = 0;
    score = 0;
    quizList.classList.add("hidden");
    quizResult.classList.add("hidden");
    quizContainer.classList.remove("hidden");
    showQuestion();
}

function showQuestion() {
    answered = false;
    const question = questions[currentQuestion];
    questionNumber.textContent =
        `Вопрос ${currentQuestion + 1} из ${questions.length}`;

    questionText.textContent =
        `Как переводится слово "${question.word.word}"?`;

    quizProgress.style.width =
        `${(currentQuestion / questions.length) * 100}%`;

    answerFeedback.textContent = "";
    answerFeedback.className = "answer-feedback";

    nextButton.disabled = true;
    nextButton.textContent =
        currentQuestion === questions.length - 1
            ? "Завершить тест"
            : "Следующий вопрос";

    answerOptions.replaceChildren();
    question.options.forEach(option => {
        const button = document.createElement("button");
        button.className = "answer-option";
        button.textContent = option.translation;
        button.dataset.wordId = option.id;
        button.addEventListener("click", () => {
            checkAnswer(button, option, question.word);
        });
        answerOptions.append(button);
    });
}

function checkAnswer(button, selected, correct) {
    if (answered) {
        return;
    }
    answered = true;
    const buttons = answerOptions.querySelectorAll(".answer-option");
    buttons.forEach(option => {
        option.disabled = true;
        if (Number(option.dataset.wordId) === correct.id) {
            option.classList.add("correct");
        }
    });


    if (selected.id === correct.id) {
        score++;

        answerFeedback.textContent = "Правильно! Отличная работа.";
        answerFeedback.classList.add("success");
    } else {
        button.classList.add("incorrect");
        answerFeedback.textContent =
            `Неправильно. Верный ответ: ${correct.translation}`;
        answerFeedback.classList.add("error");
    }

    quizProgress.style.width =
        `${((currentQuestion + 1) / questions.length) * 100}%`;
    nextButton.disabled = false;
}

function showResult() {
    quizContainer.classList.add("hidden");
    quizResult.classList.remove("hidden");
    const percentage = Math.round(
        (score / questions.length) * 100
    );
    saveQuizResult(currentQuiz.title, score, questions.length);

    let message = "Попробуй ещё раз, и результат обязательно станет лучше!";
    if (percentage >= 90) {
        message = "Отличный результат! Ты прекрасно знаешь эту тему.";
    } else if (percentage >= 70) {
        message = "Хорошая работа! Ты хорошо знаешь эту тему.";
    } else if (percentage >= 50) {
        message = "Неплохо! Есть несколько слов, которые стоит повторить.";
    }


    const title = document.createElement("h2");
    title.textContent = "Тест завершён!";
    const scoreText = document.createElement("p");
    scoreText.className = "result-score";
    scoreText.textContent = `${score} из ${questions.length}`;
    const percentageText = document.createElement("p");
    percentageText.className = "result-percentage";
    percentageText.textContent = `${percentage}% правильных ответов`;
    const messageText = document.createElement("p");
    messageText.textContent = message;
    const retryButton = document.createElement("button");
    retryButton.className = "primary-button";
    retryButton.textContent = "Пройти ещё раз";
    retryButton.addEventListener("click", () => {
        startQuiz(currentQuiz);
    });


    const listButton = document.createElement("button");
    listButton.className = "secondary-button";
    listButton.textContent = "К списку тестов";
    listButton.addEventListener("click", showQuizList);

    quizResult.replaceChildren(
        title,
        scoreText,
        percentageText,
        messageText,
        retryButton,
        listButton
    );
    document.dispatchEvent(new Event("progressUpdated"));
}

function nextQuestion() {
    if (!answered) {
        return;
    }
    currentQuestion++;
    if (currentQuestion < questions.length) {
        showQuestion();
    } else {
        showResult();
    }
}

export function initQuizzes() {
    createQuizCards();
    nextButton.addEventListener("click", nextQuestion);
    backButton.addEventListener("click", showQuizList);
}
