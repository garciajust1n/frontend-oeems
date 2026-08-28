import { apiService } from './apiService.js';
import { escapeHtml } from './htmlEscape.js';

let currentResults = [];
const notifyOverrides = {};

function renderRows(results) {
  const tbody = document.getElementById('resultsTableBody');
  tbody.innerHTML = results.map((result) => `
    <tr data-id="${result._id}">
      <td title="Logic R.: ${result.logicReasoning} | Math: ${result.math}">${escapeHtml(result.name)}</td>
      <td>${result.rawScore}</td>
      <td>${escapeHtml(result.programRecommendation)}</td>
      <td>${result.logicReasoning}</td>
      <td>${result.math}</td>
      <td class="${result.result === 'PASSED' ? 'grc-result-pass' : 'grc-result-fail'}">${result.result}</td>
      <td>
        <button type="button" class="grc-notify-btn passed ${result.notifyStatus === 'passed' ? 'selected' : ''}" ${result.notifyStatus === 'failed' ? 'disabled' : ''}>PASSED</button>
        <button type="button" class="grc-notify-btn failed ${result.notifyStatus === 'failed' ? 'selected' : ''}" ${result.notifyStatus === 'passed' ? 'disabled' : ''}>FAILED</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('tr').forEach((row) => {
    const id = row.dataset.id;
    row.querySelector('.grc-notify-btn.passed').addEventListener('click', async () => {
      const response = await apiService.notifyResult(id, 'passed');
      if (response.success) applyLocalNotifyUpdate(id, 'passed');
    });
    row.querySelector('.grc-notify-btn.failed').addEventListener('click', async () => {
      const response = await apiService.notifyResult(id, 'failed');
      if (response.success) applyLocalNotifyUpdate(id, 'failed');
    });
  });
}

function applyLocalNotifyUpdate(id, notifyStatus) {
  notifyOverrides[id] = notifyStatus;
  const result = currentResults.find((r) => r._id === id);
  if (result) result.notifyStatus = notifyStatus;
  renderRows(currentResults);
}

async function loadResults() {
  const response = await apiService.getResults();
  if (response.success) {
    currentResults = response.data.map((result) => ({
      ...result,
      notifyStatus: notifyOverrides[result._id] || result.notifyStatus,
    }));
    renderRows(currentResults);
  }
}

document.addEventListener('components:allLoaded', () => {
  const tbody = document.getElementById('resultsTableBody');
  if (!tbody) return;
  loadResults();
});
