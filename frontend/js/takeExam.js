import { apiService } from './apiService.js';
import { getCurrentApplicantId } from './session.js';
import { escapeHtml } from './htmlEscape.js';

const EXAM_DURATION_SECONDS = 15 * 60;

let examQuestions = [];
let currentIndex = 0;
let answers = {};
let timerRemaining = EXAM_DURATION_SECONDS;
let timerHandle = null;
let examInProgress = true;

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function renderQuestion() {
  const question = examQuestions[currentIndex];
  document.getElementById('examCategoryBadge').textContent = question.categoryLabel;
  document.getElementById('examProgressLabel').textContent = `Question ${currentIndex + 1} of ${examQuestions.length}`;
  document.getElementById('examProgressBar').style.width = `${((currentIndex + 1) / examQuestions.length) * 100}%`;
  document.getElementById('examQuestionText').textContent = question.text;

  const optionsContainer = document.getElementById('examOptionsContainer');
  optionsContainer.innerHTML = '';
  question.options.forEach((optionText, index) => {
    const label = document.createElement('label');
    label.className = 'grc-exam-option';
    label.innerHTML = `
      <input type="radio" name="examOption" value="${index}" class="form-check-input me-2" ${answers[question.id] === index ? 'checked' : ''}>
      ${String.fromCharCode(65 + index)}. ${escapeHtml(optionText)}
    `;
    label.querySelector('input').addEventListener('change', () => {
      answers[question.id] = index;
    });
    optionsContainer.appendChild(label);
  });

  const nextBtn = document.getElementById('examNextBtn');
  nextBtn.textContent = currentIndex === examQuestions.length - 1 ? 'SUBMIT' : 'NEXT';
}

async function finishExam() {
  examInProgress = false;
  clearInterval(timerHandle);
  const response = await apiService.submitExam(getCurrentApplicantId(), answers);
  if (response.success) {
    sessionStorage.setItem('oeemsExamResult', JSON.stringify(response.data));
  }
  window.location.href = '/pages/applicant/examResultPage.html';
}

document.addEventListener('components:allLoaded', async () => {
  const nextBtn = document.getElementById('examNextBtn');
  if (!nextBtn) return;

  const response = await apiService.getExamQuestions();
  if (!response.success) return;

  // The backend already filters to scorable questions and strips correctIndex
  // before this ever reaches the browser (see GET /api/exam/questions).
  examQuestions = [];
  response.data.categories.forEach((category) => {
    category.questions.forEach((question) => {
      examQuestions.push({ ...question, categoryLabel: category.label });
    });
  });

  renderQuestion();

  nextBtn.addEventListener('click', async () => {
    if (currentIndex < examQuestions.length - 1) {
      currentIndex += 1;
      renderQuestion();
    } else {
      await finishExam();
    }
  });

  const timerEl = document.getElementById('examTimer');
  timerHandle = setInterval(async () => {
    timerRemaining -= 1;
    timerEl.textContent = formatTime(Math.max(timerRemaining, 0));
    if (timerRemaining <= 0) {
      await finishExam();
    }
  }, 1000);

  window.addEventListener('beforeunload', (event) => {
    if (examInProgress) {
      event.preventDefault();
      event.returnValue = '';
    }
  });
});
