import { apiService } from './apiService.js';
import { escapeHtml } from './htmlEscape.js';

let questionnaireData = null;
let activeCategoryKey = null;

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function getActiveCategory() {
  return questionnaireData.categories.find((c) => c.key === activeCategoryKey);
}

function renderCategoryList() {
  const list = document.getElementById('categoryList');
  list.innerHTML = '';
  questionnaireData.categories.forEach((category) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `grc-category-item ${category.key === activeCategoryKey ? 'active' : ''}`;
    btn.textContent = category.label;
    btn.addEventListener('click', () => {
      activeCategoryKey = category.key;
      renderCategoryList();
      renderQuestionCards();
    });
    list.appendChild(btn);
  });
}

function renderSummary() {
  const container = document.getElementById('questionnaireSummary');
  container.innerHTML = questionnaireData.categories.map((category) => `
    <div class="grc-summary-category">
      <div class="label">${escapeHtml(category.label)}</div>
      <div>Items: ${category.summary.items}</div>
      <div>Total Points: ${category.summary.totalPoints}</div>
      <div>With Picture: ${category.summary.withPicture}</div>
    </div>
  `).join('');
}

function renderQuestionCards() {
  const category = getActiveCategory();
  const container = document.getElementById('questionCardsContainer');
  container.innerHTML = '';

  category.questions.forEach((question) => {
    const card = document.createElement('div');
    card.className = 'grc-question-card';
    card.innerHTML = `
      <div class="grc-question-card-header">
        <span>#${question.id}</span>
        <span>
          <button type="button" class="deleteQuestionBtn" title="Delete"><i class="bi bi-trash"></i></button>
        </span>
      </div>
      <div class="grc-question-card-body">
        <input type="text" class="form-control mb-3 questionTextInput" value="${escapeHtml(question.text)}" placeholder="Question text">
        <div class="optionsList"></div>
      </div>
    `;
    const optionsList = card.querySelector('.optionsList');
    question.options.forEach((optionText, index) => {
      const row = document.createElement('div');
      row.className = `grc-option-row ${question.correctIndex === index ? 'correct' : ''}`;
      row.innerHTML = `
        <input type="radio" name="correct-${question.id}" ${question.correctIndex === index ? 'checked' : ''}>
        <input type="text" class="form-control form-control-sm optionTextInput" value="${escapeHtml(optionText)}">
      `;
      row.querySelector('input[type=radio]').addEventListener('change', () => {
        question.correctIndex = index;
        renderQuestionCards();
      });
      row.querySelector('.optionTextInput').addEventListener('input', (event) => {
        question.options[index] = event.target.value;
      });
      optionsList.appendChild(row);
    });

    const addOptionBtn = document.createElement('button');
    addOptionBtn.type = 'button';
    addOptionBtn.className = 'grc-btn-outline btn-sm mt-1';
    addOptionBtn.textContent = 'Add option';
    addOptionBtn.addEventListener('click', () => {
      question.options.push(`Option ${question.options.length + 1}`);
      renderQuestionCards();
    });
    card.querySelector('.grc-question-card-body').appendChild(addOptionBtn);

    card.querySelector('.questionTextInput').addEventListener('input', (event) => {
      question.text = event.target.value;
    });
    card.querySelector('.deleteQuestionBtn').addEventListener('click', async () => {
      await apiService.deleteQuestion(activeCategoryKey, question.id);
      const category2 = getActiveCategory();
      category2.questions = category2.questions.filter((q) => q.id !== question.id);
      renderQuestionCards();
    });

    container.appendChild(card);
  });
}

document.addEventListener('components:allLoaded', async () => {
  const categoryList = document.getElementById('categoryList');
  if (!categoryList) return;

  const response = await apiService.getQuestionnaire();
  if (!response.success) return;
  questionnaireData = response.data;
  activeCategoryKey = questionnaireData.categories[0].key;

  renderCategoryList();
  renderQuestionCards();
  renderSummary();

  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    const input = document.getElementById('newCategoryInput');
    const label = input.value.trim();
    if (!label) return;
    const key = slugify(label);
    questionnaireData.categories.push({ key, label, summary: { items: 0, totalPoints: 0, withPicture: 0 }, questions: [] });
    activeCategoryKey = key;
    input.value = '';
    renderCategoryList();
    renderQuestionCards();
    renderSummary();
  });

  document.getElementById('addQuestionBtn').addEventListener('click', () => {
    const category = getActiveCategory();
    const prefixMap = { logicalReasoning: 'LR', abstract: 'AB', filipino: 'FIL', english: 'ENG', math: 'MATH' };
    const prefix = prefixMap[category.key] || category.key.slice(0, 3).toUpperCase();
    const existingNumbers = category.questions
      .map((q) => parseInt(q.id.match(/^Q(\d+)/)?.[1] || '0', 10))
      .filter((n) => !Number.isNaN(n));
    const nextNumber = existingNumbers.length ? Math.max(...existingNumbers) + 1 : 1;
    category.questions.push({
      id: `Q${String(nextNumber).padStart(3, '0')}${prefix}`,
      text: 'Untitled Question', hasImage: false, type: 'multiple-choice',
      options: ['Option 1'], correctIndex: null,
    });
    renderQuestionCards();
  });

  document.getElementById('saveQuestionnaireBtn').addEventListener('click', async () => {
    const category = getActiveCategory();
    for (const question of category.questions) {
      await apiService.saveQuestion(activeCategoryKey, question);
    }
    const savedMsg = document.getElementById('questionnaireSavedMsg');
    savedMsg.classList.remove('d-none');
    setTimeout(() => savedMsg.classList.add('d-none'), 2000);
  });

  document.getElementById('exportJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(questionnaireData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'questionnaire.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });

  document.getElementById('importJsonInput').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const text = await file.text();
    questionnaireData = JSON.parse(text);
    activeCategoryKey = questionnaireData.categories[0].key;
    renderCategoryList();
    renderQuestionCards();
    renderSummary();
  });
});
