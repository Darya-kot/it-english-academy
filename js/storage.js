const STORAGE_KEY = "itEnglishAcademyProgress";

function getProgress() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        return {
            learnedWords: [],
            results: []
        };
    }
    try {
        const progress = JSON.parse(saved);
        return {
            learnedWords: Array.isArray(progress.learnedWords)
                ? progress.learnedWords
                : [],
            results: Array.isArray(progress.results)
                ? progress.results
                : []
        };
    } catch {
        return {
            learnedWords: [],
            results: []
        };
    }
}
function saveProgress(progress) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}
export function getLearnedWords() {
    return getProgress().learnedWords;
}
export function toggleLearnedWord(wordId) {
    const progress = getProgress();
    const index = progress.learnedWords.indexOf(wordId);
    if (index === -1) {
        progress.learnedWords.push(wordId);
    } else {
        progress.learnedWords.splice(index, 1);
    }
    saveProgress(progress);
    return progress.learnedWords;
}

export function saveQuizResult(title, score, total) {
    const progress = getProgress();
    progress.results.push({
        title,
        score,
        total,
        date: new Date().toLocaleDateString("ru-RU")
    });
    saveProgress(progress);
}

export function getQuizResults() {
    return getProgress().results;
}

export function resetProgress() {
    localStorage.removeItem(STORAGE_KEY);
}
