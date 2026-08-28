import { apiService } from './apiService.js';
import { escapeHtml } from './htmlEscape.js';

function renderOverviewChart(facilities) {
  new Chart(document.getElementById('facilityOverviewChart'), {
    type: 'bar',
    data: {
      labels: ['Total Facility', 'Active Examinees'],
      datasets: [{ data: [facilities.totalFacility, facilities.activeExaminees], backgroundColor: ['#FFC107', '#00BF63'] }],
    },
    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
  });
}

function renderOverallPcStatusChart(overallPcStatus) {
  new Chart(document.getElementById('overallPcStatusChart'), {
    type: 'pie',
    data: {
      labels: Object.keys(overallPcStatus),
      datasets: [{ data: Object.values(overallPcStatus), backgroundColor: ['#FFC107', '#00BF63', '#FF914D', '#FF3131'] }],
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
  });
}

function renderComlabCards(comlabs) {
  const container = document.getElementById('comlabCardsContainer');
  container.innerHTML = comlabs.map((comlab) => `
    <div class="col-12 col-md-6">
      <div class="grc-comlab-card">
        <h2 class="h6 grc-text-red text-uppercase">${escapeHtml(comlab.name)}</h2>
        <div class="grc-pc-dot-grid">
          ${comlab.pcs.map((status) => `<span class="grc-pc-dot ${escapeHtml(status)}"></span>`).join('')}
        </div>
        <p class="small mb-1">Facilitator: <strong>${comlab.facilitators.map(escapeHtml).join(', ')}</strong></p>
        <p class="small mb-0">
          Occupation: <span class="grc-status-dot ${escapeHtml(comlab.occupation)}"></span>
          <span class="ms-3">Floor ${comlab.floor}</span>
        </p>
      </div>
    </div>
  `).join('');
}

document.addEventListener('components:allLoaded', async () => {
  const container = document.getElementById('comlabCardsContainer');
  if (!container) return;

  const response = await apiService.getFacilities();
  if (!response.success) return;

  renderOverviewChart(response.data);
  renderOverallPcStatusChart(response.data.overallPcStatus);
  renderComlabCards(response.data.comlabs);
});
