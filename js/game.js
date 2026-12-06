import { words } from "./data.js";

const QUESTIONS_PER_ROUND = 10;
const gameContainer = document.querySelector("#game-container");



let questions = [];
let currentQuestion = 0;
let score = 0;
let streak = 0;
let mistakes = [];
let answered = false;