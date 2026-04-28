// Use Strict Mode for Best Practices
"use strict";

// State variables
let currentQuestionIndex = 0;
let score = 0;
let timerInterval = null;
let timeoutId = null;
let timeLeft = 15;
let isAcceptingAnswers = false;

// DOM Elements Collection
const DOM = {
    homeContainer: document.getElementById('home-container'),
    quizContainer: document.getElementById('quiz-container'),
    resultContainer: document.getElementById('result-container'),
    startBtn: document.getElementById('start-btn'),
    questionText: document.getElementById('question-text'),
    optionsContainer: document.getElementById('options-container'),
    nextBtn: document.getElementById('next-btn'),
    timerDisplay: document.getElementById('timer'),
    questionCounter: document.getElementById('question-counter'),
    progressBar: document.getElementById('progress-bar'),
    scoreText: document.getElementById('score-text'),
    totalText: document.getElementById('total-text'),
    percentageScore: document.getElementById('percentage-score'),
    resultMessage: document.getElementById('result-message'),
    motivationalIcon: document.getElementById('motivational-icon'),
    restartBtn: document.getElementById('restart-btn')
};

// Ensure all DOM elements exist before running logic
function checkDOM() {
    for (const key in DOM) {
        if (!DOM[key]) {
            console.error(`Missing DOM element: ${key}`);
            return false;
        }
    }
    if (typeof questions === 'undefined' || !Array.isArray(questions) || questions.length === 0) {
        console.error("questions.js failed to load properly or is empty.");
        return false;
    }
    return true;
}

// Utility: Switch Screens smoothly (Forces DOM reflow for CSS animations)
function switchScreen(hideScreen, showScreen) {
    hideScreen.classList.remove('active');
    setTimeout(() => {
        hideScreen.classList.add('hidden');
        showScreen.classList.remove('hidden');
        // Force reflow
        void showScreen.offsetWidth;
        showScreen.classList.add('active');
    }, 500); 
}

// A. QUIZ INITIALIZATION
function initApp() {
    if (!checkDOM()) return;

    DOM.startBtn.addEventListener('click', () => {
        DOM.startBtn.disabled = true; // Prevent double click bugs
        switchScreen(DOM.homeContainer, DOM.quizContainer);
        setTimeout(() => {
            startQuiz();
            DOM.startBtn.disabled = false;
        }, 500);
    });

    DOM.nextBtn.addEventListener('click', handleNextQuestion);
    
    DOM.restartBtn.addEventListener('click', () => {
        DOM.restartBtn.disabled = true;
        switchScreen(DOM.resultContainer, DOM.homeContainer);
        setTimeout(() => {
            DOM.restartBtn.disabled = false;
        }, 500);
    });
}

function startQuiz() {
    currentQuestionIndex = 0;
    score = 0;
    DOM.totalText.textContent = questions.length;
    DOM.nextBtn.classList.add('hidden');
    loadQuestion();
}

// B. LOAD QUESTION FUNCTION
function loadQuestion() {
    // Reset state and timers
    isAcceptingAnswers = true;
    DOM.nextBtn.classList.add('hidden');
    clearInterval(timerInterval);
    clearTimeout(timeoutId);
    timeLeft = 15;
    updateTimerDisplay();
    
    const currentQuestion = questions[currentQuestionIndex];
    
    // Process UI Updates
    DOM.questionText.textContent = currentQuestion.question;
    DOM.questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${questions.length}`;
    
    const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
    DOM.progressBar.style.width = `${progressPercent}%`;

    // Clear and construct options securely
    DOM.optionsContainer.innerHTML = '';
    
    currentQuestion.options.forEach(option => {
        const button = document.createElement('button');
        button.classList.add('option-btn');
        button.textContent = option; // Prevents XSS via textContent
        button.addEventListener('click', () => selectAnswer(button, option, currentQuestion.correctAnswer));
        DOM.optionsContainer.appendChild(button);
    });

    // Start background timer
    timerInterval = setInterval(updateTimer, 1000);
}

// C. ANSWER SELECTION EVENT
function selectAnswer(selectedButton, selectedOption, correctAnswer) {
    // Avoid double selections
    if (!isAcceptingAnswers) return;
    isAcceptingAnswers = false;
    
    clearInterval(timerInterval);
    
    const isCorrect = (selectedOption === correctAnswer);
    
    if (isCorrect) {
        selectedButton.classList.add('correct');
        score++;
    } else {
        selectedButton.classList.add('wrong');
    }

    // Freeze UI and highlight the correct answer
    const allButtons = DOM.optionsContainer.children;
    for (let i = 0; i < allButtons.length; i++) {
        allButtons[i].disabled = true;
        if (allButtons[i].textContent === correctAnswer) {
            allButtons[i].classList.add('correct');
        }
    }

    DOM.nextBtn.classList.remove('hidden');
}

// D. TIMER EVENT LOGIC
function updateTimer() {
    timeLeft--;
    updateTimerDisplay();
    
    if (timeLeft <= 0) {
        clearInterval(timerInterval);
        handleTimeOut();
    }
}

function updateTimerDisplay() {
    DOM.timerDisplay.textContent = `${timeLeft}s`;
    
    if (timeLeft <= 5 && timeLeft > 0) {
        DOM.timerDisplay.style.color = '#ff4b4b'; // Warning state
        DOM.timerDisplay.style.transform = 'scale(1.1)';
    } else {
        DOM.timerDisplay.style.color = '#ffffff'; // Default state
        DOM.timerDisplay.style.transform = 'scale(1)';
    }
}

function handleTimeOut() {
    isAcceptingAnswers = false;
    
    const currentQuestion = questions[currentQuestionIndex];
    const allButtons = DOM.optionsContainer.children;
    
    for (let i = 0; i < allButtons.length; i++) {
        allButtons[i].disabled = true;
        if (allButtons[i].textContent === currentQuestion.correctAnswer) {
            allButtons[i].classList.add('correct');
        }
    }

    // Unattended timeout triggers automatic progression
    timeoutId = setTimeout(() => {
        handleNextQuestion();
    }, 2000);
}

// E. NEXT QUESTION PROGRESSION
function handleNextQuestion() {
    // Prevent accidental multi-clicks fast-forwarding the quiz
    DOM.nextBtn.classList.add('hidden');
    clearTimeout(timeoutId);
    
    currentQuestionIndex++;
    
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        showResult();
    }
}

// F. RESULT AGGREGATION & VIEW
function showResult() {
    switchScreen(DOM.quizContainer, DOM.resultContainer);
    
    DOM.progressBar.style.width = '100%';

    const percentage = Math.round((score / questions.length) * 100);
    
    DOM.scoreText.textContent = score;
    DOM.percentageScore.textContent = `${percentage}%`;

    // Dynamic thresholds explicitly mapped
    if (percentage >= 90) {
        DOM.resultMessage.textContent = 'Excellent Performer!';
        DOM.motivationalIcon.textContent = '🏆';
        DOM.percentageScore.style.color = '#00ff88'; // Green
    } else if (percentage >= 70) {
        DOM.resultMessage.textContent = 'Good Job!';
        DOM.motivationalIcon.textContent = '🌟';
        DOM.percentageScore.style.color = '#00ff88'; // Green
    } else if (percentage >= 50) {
        DOM.resultMessage.textContent = 'Average, Try Again!';
        DOM.motivationalIcon.textContent = '👍';
        DOM.percentageScore.style.color = '#fadd02'; // Yellow
    } else {
        DOM.resultMessage.textContent = 'Need Improvement!';
        DOM.motivationalIcon.textContent = '📚';
        DOM.percentageScore.style.color = '#ff4b4b'; // Red
    }
}

// Boot application when DOM is ready
document.addEventListener("DOMContentLoaded", initApp);
