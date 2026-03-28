/* =========================================================
   script.js — Quiz App Logic
   Structure:
     1. Question Bank
     2. DOM References
     3. State Variables
     4. Core Functions
        - startQuiz()
        - showQuestion()
        - buildAnswerButtons()
        - selectAnswer()
        - showNextButton()
        - nextQuestion()
        - showResults()
        - resetState()
   ========================================================= */

/* ── 1. Question Bank ─────────────────────────────────── */
/* Each question object has:
   - question  : string  — the question text
   - answers   : array   — list of answer option objects
     - text    : string  — the answer label
     - correct : boolean — whether this is the right answer     */

const questions = [
  {
    question: "What does HTML stand for?",
    answers: [
      { text: "Hyper Text Markup Language",   correct: true  },
      { text: "Home Tool Markup Language",     correct: false },
      { text: "Hyperlinks and Text Mark-up",   correct: false },
      { text: "High-level Text Making Lang",   correct: false },
    ],
  },
  {
    question: "Which HTML tag is used to link an external CSS file?",
    answers: [
      { text: "<style>",                       correct: false },
      { text: "<script>",                      correct: false },
      { text: "<link>",                        correct: true  },
      { text: "<css>",                         correct: false },
    ],
  },
  {
    question: "What does CSS stand for?",
    answers: [
      { text: "Colorful Style Sheets",         correct: false },
      { text: "Cascading Style Sheets",        correct: true  },
      { text: "Computer Style Sheets",         correct: false },
      { text: "Creative Style Syntax",         correct: false },
    ],
  },
  {
    question: "Which CSS property changes the text color of an element?",
    answers: [
      { text: "font-color",                    correct: false },
      { text: "text-color",                    correct: false },
      { text: "background-color",              correct: false },
      { text: "color",                         correct: true  },
    ],
  },
  {
    question: "What does JavaScript primarily add to a webpage?",
    answers: [
      { text: "Structure and content",         correct: false },
      { text: "Visual styling",                correct: false },
      { text: "Interactivity and behaviour",   correct: true  },
      { text: "Database connections",          correct: false },
    ],
  },
  {
    question: "What does DOM stand for in web development?",
    answers: [
      { text: "Document Object Model",         correct: true  },
      { text: "Display Output Mode",           correct: false },
      { text: "Data Object Manager",           correct: false },
      { text: "Dynamic Object Map",            correct: false },
    ],
  },
  {
    question: "Which JavaScript method selects an element by its ID?",
    answers: [
      { text: "document.querySelector()",      correct: false },
      { text: "document.getElement()",         correct: false },
      { text: "document.findById()",           correct: false },
      { text: "document.getElementById()",     correct: true  },
    ],
  },
  {
    question: "Which CSS property is used to create space INSIDE an element's border?",
    answers: [
      { text: "margin",                        correct: false },
      { text: "padding",                       correct: true  },
      { text: "spacing",                       correct: false },
      { text: "border-gap",                    correct: false },
    ],
  },
  {
    question: "Which HTML element is the correct one for the largest heading?",
    answers: [
      { text: "<h6>",                          correct: false },
      { text: "<heading>",                     correct: false },
      { text: "<head>",                        correct: false },
      { text: "<h1>",                          correct: true  },
    ],
  },
  {
    question: "In CSS Flexbox, which property aligns children along the MAIN axis?",
    answers: [
      { text: "align-items",                   correct: false },
      { text: "justify-content",               correct: true  },
      { text: "flex-direction",                correct: false },
      { text: "align-content",                 correct: false },
    ],
  },
];

/* ── 2. DOM References ────────────────────────────────── */
/* Grab references to all the HTML elements we'll manipulate */

const questionText    = document.getElementById("questionText");
const answersGrid     = document.getElementById("answersGrid");
const nextBtn         = document.getElementById("nextBtn");
const questionCounter = document.getElementById("questionCounter");
const progressFill    = document.getElementById("progressFill");

const questionSection = document.getElementById("questionSection");
const resultSection   = document.getElementById("resultSection");

const resultIcon      = document.getElementById("resultIcon");
const resultHeading   = document.getElementById("resultHeading");
const resultScore     = document.getElementById("resultScore");
const resultMessage   = document.getElementById("resultMessage");
const restartBtn      = document.getElementById("restartBtn");

/* ── 3. State Variables ───────────────────────────────── */
/* These track where the user is in the quiz */

let currentQuestionIndex = 0;   // which question we are on (0-based)
let score                = 0;   // how many correct answers so far

/* ── 4. Core Functions ────────────────────────────────── */

/* ── startQuiz()
   Resets all state and begins the quiz from question 1.
   Also called by the "Play Again" button.                   */
function startQuiz() {
  currentQuestionIndex = 0;
  score                = 0;

  // Show the question section, hide the results section
  questionSection.classList.remove("hidden");
  nextBtn.classList.remove("hidden");
  resultSection.classList.add("hidden");

  // Load the first question
  showQuestion();
}

/* ── showQuestion()
   Renders the current question and its answer buttons.       */
function showQuestion() {
  // Guard: if we've run out of questions, show results
  if (currentQuestionIndex >= questions.length) {
    showResults();
    return;
  }

  // Get the current question object from the array
  const currentQuestion = questions[currentQuestionIndex];

  // Update the question text
  questionText.textContent = currentQuestion.question;

  // Update the progress bar (e.g. question 3 of 10 → 30%)
  const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
  progressFill.style.width = progressPercent + "%";

  // Update the counter label, e.g. "Question 3 of 10"
  questionCounter.textContent =
    `Question ${currentQuestionIndex + 1} of ${questions.length}`;

  // Clear old answer buttons and build new ones
  resetState();
  buildAnswerButtons(currentQuestion.answers);

  // Hide the Next button until an answer is selected
  nextBtn.classList.add("hidden");
}

/* ── buildAnswerButtons(answers)
   Dynamically creates one <button> for each answer option
   and appends it to the answers grid.
   @param {Array} answers — array of { text, correct } objects */
function buildAnswerButtons(answers) {
  answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.textContent  = answer.text;
    button.classList.add("btn-answer");

    // Store whether this answer is correct as a data attribute
    button.dataset.correct = answer.correct;

    // Stagger the entrance animation so buttons appear one by one
    button.style.animationDelay = `${index * 60}ms`;

    // When clicked, run selectAnswer()
    button.addEventListener("click", selectAnswer);

    answersGrid.appendChild(button);
  });
}

/* ── selectAnswer(event)
   Runs when the user clicks an answer button.
   - Highlights correct answer green, wrong answer red
   - Disables all buttons so user can't change answer
   - Increases score if the user was correct
   - Reveals the Next button                                  */
function selectAnswer(event) {
  const clickedButton = event.target;

  // Read the data attribute we stored in buildAnswerButtons()
  const isCorrect = clickedButton.dataset.correct === "true";

  if (isCorrect) {
    clickedButton.classList.add("correct");
    score++; // ✅ Increment score for correct answer
  } else {
    clickedButton.classList.add("wrong");

    // Also highlight which button WAS correct so user can learn
    highlightCorrectAnswer();
  }

  // Disable ALL answer buttons — user gets one shot only
  disableAllAnswerButtons();

  // Reveal the Next button
  showNextButton();
}

/* ── highlightCorrectAnswer()
   After a wrong selection, find and highlight the correct
   button so the user sees the right answer.                  */
function highlightCorrectAnswer() {
  const allButtons = answersGrid.querySelectorAll(".btn-answer");

  allButtons.forEach((button) => {
    if (button.dataset.correct === "true") {
      button.classList.add("correct");
    }
  });
}

/* ── disableAllAnswerButtons()
   Sets disabled=true on every answer button after the user
   picks one, preventing multiple selections.                 */
function disableAllAnswerButtons() {
  const allButtons = answersGrid.querySelectorAll(".btn-answer");
  allButtons.forEach((button) => {
    button.disabled = true;
  });
}

/* ── showNextButton()
   Makes the Next button visible after an answer is chosen.   */
function showNextButton() {
  nextBtn.classList.remove("hidden");
}

/* ── nextQuestion()
   Advances to the next question when Next is clicked,
   or shows the results screen if the quiz is finished.
   Called by the Next button's event listener.               */
function nextQuestion() {
  currentQuestionIndex++;

  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResults();
  }
}

/* ── showResults()
   Hides the quiz and shows the final score screen.           */
function showResults() {
  // Hide quiz elements
  questionSection.classList.add("hidden");
  nextBtn.classList.add("hidden");

  // Fill the progress bar to 100%
  progressFill.style.width = "100%";
  questionCounter.textContent = `Quiz Complete!`;

  // Calculate percentage score
  const percentage = Math.round((score / questions.length) * 100);

  // Choose an emoji and message based on the score
  let icon, heading, message;

  if (percentage === 100) {
    icon    = "🏆";
    heading = "Perfect Score!";
    message = "Incredible! You aced every question!";
  } else if (percentage >= 70) {
    icon    = "🎉";
    heading = "Great Job!";
    message = "Solid work — you know your web dev basics!";
  } else if (percentage >= 40) {
    icon    = "📚";
    heading = "Not Bad!";
    message = "A bit more practice and you'll nail it.";
  } else {
    icon    = "💪";
    heading = "Keep Going!";
    message = "Don't give up — try again and see your score rise!";
  }

  // Update the result section content
  resultIcon.textContent    = icon;
  resultHeading.textContent = heading;
  resultScore.textContent   = `Your Score: ${score} out of ${questions.length}`;
  resultMessage.textContent = message;

  // Show the result section
  resultSection.classList.remove("hidden");
}

/* ── resetState()
   Clears the answers grid before loading a new question.
   Without this, old buttons would stack up in the DOM.       */
function resetState() {
  // Remove every child element inside the answers grid
  while (answersGrid.firstChild) {
    answersGrid.removeChild(answersGrid.firstChild);
  }
}

/* ── 5. Event Listeners ───────────────────────────────── */

// "Next Question" button → advance to the next question
nextBtn.addEventListener("click", nextQuestion);

// "Play Again" button → restart the quiz from scratch
restartBtn.addEventListener("click", startQuiz);

/* ── 6. Kick Off the Quiz ─────────────────────────────── */
/* This runs once the page loads, starting the quiz. */
startQuiz();