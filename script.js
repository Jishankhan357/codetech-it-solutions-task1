// Application State
let currentUsername = localStorage.getItem("devQuizUsername") || "";
let currentQuestionIndex = 0;
let score = 0;
let time = 15;
let timerInterval = null;
let totalTimeTaken = 0;

// Question Pool
const questions = [
  {
    question: "What does HTML stand for?",
    options: [
      "Hyperlinks and Text Markup Language",
      "Home Tool Markup Language",
      "HyperText Markup Language",
      "HyperText Making Language",
    ],
    correctIndex: 2,
  },
  {
    question:
      "Which HTML5 element is used to display independent, self-contained content?",
    options: ["<section>", "<article>", "<aside>", "<div>"],
    correctIndex: 1,
  },
  {
    question: "Which tag is used to create a hyperlink in HTML?",
    options: ["<link>", "<a>", "<href>", "<hyper>"],
    correctIndex: 1,
  },
  {
    question:
      "Which attribute is used to specify a unique identifier for an HTML element?",
    options: ["class", "id", "style", "name"],
    correctIndex: 1,
  },
  {
    question:
      "Which semantic tag is best suited for wrapping the main navigation links?",
    options: ["<nav>", "<section>", "<header>", "<menu>"],
    correctIndex: 0,
  },
  {
    question: "What does CSS stand for?",
    options: [
      "Computer Style Sheets",
      "Creative Style Sheets",
      "Cascading Style Sheets",
      "Colorful Style Sheets",
    ],
    correctIndex: 2,
  },
  {
    question: "Which CSS property is used to control the text size?",
    options: ["text-size", "font-style", "font-size", "text-style"],
    correctIndex: 2,
  },
  {
    question: "How do you select an element with the ID 'demo' in CSS?",
    options: [".demo", "#demo", "demo", "*demo"],
    correctIndex: 1,
  },
  {
    question: "Which CSS property is used to change the background color?",
    options: ["color", "bg-color", "background-color", "background-image"],
    correctIndex: 2,
  },
  {
    question: "What is the default value of the position property in CSS?",
    options: ["relative", "absolute", "static", "fixed"],
    correctIndex: 2,
  },
  {
    question: "Inside which HTML element do we put the JavaScript code?",
    options: ["<javascript>", "<scripting>", "<js>", "<script>"],
    correctIndex: 3,
  },
  {
    question: "How do you create a function in JavaScript?",
    options: [
      "function myFunction()",
      "function:myFunction()",
      "create myFunction()",
      "function = myFunction()",
    ],
    correctIndex: 0,
  },
  {
    question:
      "Which keyword is used to declare a block-scoped variable that cannot be reassigned?",
    options: ["var", "let", "const", "def"],
    correctIndex: 2,
  },
  {
    question: "How do you write 'Hello World' in an alert box?",
    options: [
      "msgBox('Hello World');",
      "alertBox('Hello World');",
      "msg('Hello World');",
      "alert('Hello World');",
    ],
    correctIndex: 3,
  },
  {
    question: "What is the correct way to write a JavaScript array?",
    options: [
      "const colors = (1:'red', 2:'green')",
      "const colors = ['red', 'green', 'blue']",
      "const colors = 'red', 'green', 'blue'",
      "const colors = 1 = ('red'), 2 = ('green')",
    ],
    correctIndex: 1,
  },
];

// DOM Node References
const greetingText = document.getElementById("greeting-text");
const finalScoreEl = document.getElementById("final-score");
const accuracyText = document.getElementById("accuracy-text");
const performanceText = document.getElementById("performance-text");
const scoreCircle = document.querySelector(".score-circle");
const retryBtn = document.getElementById("retry-btn");
const shareBtn = document.getElementById("share-btn");
const welcomeScreen = document.getElementById("welcome-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startBtn = document.getElementById("start-btn");
const usernameInput = document.getElementById("username");
const displayName = document.getElementById("display-name");
const currentQEl = document.getElementById("current-q");
const totalQEl = document.getElementById("total-q");
const progressBar = document.getElementById("progress-bar");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const nextBtn = document.getElementById("next-btn");
const timerBox = document.getElementById("timer-box");
const timeLeftEl = document.getElementById("time-left");
const leaderboardBody = document.getElementById("leaderboard-body");

// Initialize Setup
totalQEl.textContent = questions.length;
if (currentUsername) {
  usernameInput.value = currentUsername;
}

startBtn.addEventListener("click", () => {
  const enteredName = usernameInput.value.trim();
  if (enteredName !== "") {
    currentUsername = enteredName;
    localStorage.setItem("devQuizUsername", currentUsername);
  } else {
    currentUsername = "Player";
  }
  displayName.textContent = currentUsername;

  welcomeScreen.classList.remove("active");

  setTimeout(() => {
    quizScreen.classList.add("active");
    loadQuestion();
  }, 500);
});

// Quiz Core Logic
function loadQuestion() {
  const q = questions[currentQuestionIndex];
  currentQEl.textContent = currentQuestionIndex + 1;

  const progressPercent = ((currentQuestionIndex + 1) / questions.length) * 100;
  progressBar.style.width = `${progressPercent}%`;

  questionText.textContent = q.question;
  optionsContainer.innerHTML = "";
  nextBtn.classList.add("hidden");

  if (currentQuestionIndex === questions.length - 1) {
    nextBtn.textContent = "See Results";
  } else {
    nextBtn.textContent = "Next Question";
  }

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.addEventListener("click", () => handleAnswer(idx, btn));
    optionsContainer.appendChild(btn);
  });

  resetTimer();
  startTimer();
}

function advanceQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex >= questions.length) {
    showResults();
  } else {
    loadQuestion();
  }
}

// Timer Management
function resetTimer() {
  clearInterval(timerInterval);
  time = 15;
  timeLeftEl.textContent = time;
  timerBox.className = "timer";
}

function startTimer() {
  timerInterval = setInterval(() => {
    time--;
    timeLeftEl.textContent = time;

    if (time <= 10 && time > 5) {
      timerBox.className = "timer warning";
    } else if (time <= 5) {
      timerBox.className = "timer danger";
    }

    if (time === 0) {
      clearInterval(timerInterval);
      autoFail();
    }
  }, 1000);
}

// Answer Evaluation
function handleAnswer(selectedIdx, btnElement) {
  clearInterval(timerInterval);
  totalTimeTaken += 15 - time;

  const q = questions[currentQuestionIndex];

  const allOptions = document.querySelectorAll(".option-btn");
  allOptions.forEach((btn) => (btn.disabled = true));

  if (selectedIdx === q.correctIndex) {
    btnElement.classList.add("correct");
    score++;

    setTimeout(() => {
      advanceQuestion();
    }, 1000);
  } else {
    btnElement.classList.add("wrong");
    allOptions[q.correctIndex].classList.add("correct");

    nextBtn.classList.remove("hidden");
  }
}

function autoFail() {
  totalTimeTaken += 15;
  const q = questions[currentQuestionIndex];
  const allOptions = document.querySelectorAll(".option-btn");
  allOptions.forEach((btn) => (btn.disabled = true));

  allOptions[q.correctIndex].classList.add("correct");
  nextBtn.classList.remove("hidden");
}

nextBtn.addEventListener("click", advanceQuestion);

// Results & Analytics
function showResults() {
  quizScreen.classList.remove("active");

  setTimeout(() => {
    resultScreen.classList.add("active");

    // UI Updates
    const percentage = Math.round((score / questions.length) * 100);
    greetingText.textContent = `Great job, ${currentUsername}!`;
    finalScoreEl.textContent = `${score}/${questions.length}`;
    accuracyText.textContent = `${percentage}%`;

    let message = "";
    let circleColor = "";

    if (percentage >= 80) {
      message = "🏆 Tech Ninja!";
      circleColor = "#2ecc71";
      accuracyText.style.color = "#2ecc71";
    } else if (percentage >= 50) {
      message = "🔥 Solid Effort!";
      circleColor = "#f39c12";
      accuracyText.style.color = "#f39c12";
    } else {
      message = "📚 Keep Learning!";
      circleColor = "#e74c3c";
      accuracyText.style.color = "#e74c3c";
    }

    performanceText.textContent = message;
    scoreCircle.style.background = `conic-gradient(${circleColor} ${percentage}%, rgba(255,255,255,0.05) 0%)`;

    // Leaderboard Logic
    let history = JSON.parse(localStorage.getItem("devQuizHistory")) || [];

    const currentAttempt = {
      attemptNo: history.length + 1,
      score: score,
      total: questions.length,
      time: totalTimeTaken,
    };

    history.push(currentAttempt);
    localStorage.setItem("devQuizHistory", JSON.stringify(history));

    leaderboardBody.innerHTML = "";
    const reversedHistory = [...history].reverse();

    reversedHistory.forEach((record, index) => {
      const tr = document.createElement("tr");
      if (index === 0) tr.className = "highlight-row";

      tr.innerHTML = `
        <td>#${record.attemptNo}</td>
        <td>${record.score}/${record.total}</td>
        <td>${record.time}s</td>
      `;
      leaderboardBody.appendChild(tr);
    });
  }, 500);
}

retryBtn.addEventListener("click", () => {
  currentQuestionIndex = 0;
  score = 0;
  totalTimeTaken = 0;

  resultScreen.classList.remove("active");
  setTimeout(() => {
    welcomeScreen.classList.add("active");
  }, 500);
});

// Clipboard API Integration
shareBtn.addEventListener("click", () => {
  const percentage = Math.round((score / questions.length) * 100);
  const appUrl = window.location.href;

  const shareText = `I just scored ${score}/${questions.length} (${percentage}%) in ${totalTimeTaken}s on the DevQuiz Interactive Challenge! 🚀\n\nCan you beat my score? Play it here: ${appUrl}`;

  navigator.clipboard
    .writeText(shareText)
    .then(() => {
      const originalText = shareBtn.textContent;
      shareBtn.textContent = "Copied to Clipboard!";
      shareBtn.style.background = "#2ecc71";
      shareBtn.style.color = "#0f172a";

      setTimeout(() => {
        shareBtn.textContent = originalText;
        shareBtn.style.background = "var(--accent-color)";
      }, 2000);
    })
    .catch((err) => {
      console.error("Clipboard API failed: ", err);
      alert("Unable to copy to clipboard. Check browser permissions.");
    });
});
