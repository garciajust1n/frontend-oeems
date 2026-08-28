import { apiService } from './apiService.js';

const PALETTE = {
  success: '#00BF63',
  danger: '#FF3131',
  warning: '#FFC107',
  orange: '#FF914D',
  red: '#AB0A0A',
  gray: '#D9D9D9',
};

function renderRoomsChart(roomsStatus) {
  const ctx = document.getElementById('roomsChart');
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Maintenance', 'Available', 'In Use'],
      datasets: [{ data: [roomsStatus.maintenance, roomsStatus.available, roomsStatus.inUse], backgroundColor: [PALETTE.warning, PALETTE.success, PALETTE.danger] }],
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
  });
}

function renderResultsBarChart(resultsByCategory) {
  const ctx = document.getElementById('resultsBarChart');
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: resultsByCategory.labels,
      datasets: [{ data: resultsByCategory.values, backgroundColor: [PALETTE.danger, PALETTE.orange, PALETTE.warning, PALETTE.success] }],
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
  });
}

function renderExaminersTrendChart(examinersTrend) {
  const ctx = document.getElementById('examinersTrendChart');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: examinersTrend.labels,
      datasets: [
        { label: 'Failed', data: examinersTrend.failed, borderColor: PALETTE.danger, backgroundColor: 'rgba(255,49,49,0.3)', fill: true, tension: 0.3 },
        { label: 'Passed', data: examinersTrend.passed, borderColor: PALETTE.success, backgroundColor: 'rgba(0,191,99,0.3)', fill: true, tension: 0.3 },
      ],
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
  });
}

function renderMiniDonut(canvasId, usedLabel, usedValue, availableLabel, availableValue) {
  const ctx = document.getElementById(canvasId);
  new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: [usedLabel, availableLabel],
      datasets: [{ data: [usedValue, availableValue], backgroundColor: [PALETTE.danger, PALETTE.success] }],
    },
    options: { responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } },
  });
}

function renderUserPanel(user) {
  document.getElementById('quickViewUserName').textContent = user.name;
  document.getElementById('quickViewUserStatus').textContent = user.status;
  document.getElementById('quickViewUserLoggedIn').textContent = user.loggedInAgo;
  document.getElementById('quickViewUserAccountId').textContent = user.accountId;
  document.getElementById('quickViewUserContact').textContent = `${user.contact} | ${user.email}`;
  document.getElementById('quickViewUserRole').textContent = user.role;
}

document.addEventListener('components:allLoaded', async () => {
  const chartsResponse = await apiService.getQuickViewCharts();
  const statusResponse = await apiService.getSystemStatus();
  if (!chartsResponse.success || !statusResponse.success) return;

  renderRoomsChart(chartsResponse.data.roomsStatus);
  renderResultsBarChart(chartsResponse.data.resultsByCategory);
  renderExaminersTrendChart(chartsResponse.data.examinersTrend);

  const status = statusResponse.data;
  renderMiniDonut('studentStorageDonut', 'Used', status.studentResultsStorage.usedPct, 'Available', status.studentResultsStorage.availablePct);
  renderMiniDonut('accountsStorageDonut', 'Created', status.accountsStorage.createdPct, 'Available', status.accountsStorage.availablePct);
  renderMiniDonut('oeesUsersDonut', 'Offline', status.oeesUsers.offlinePct, 'Online', status.oeesUsers.onlinePct);

  renderUserPanel(status.user);
});
