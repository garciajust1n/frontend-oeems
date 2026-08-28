import { apiService } from './apiService.js';
import { escapeHtml } from './htmlEscape.js';

let currentApplications = [];
const approvalOverrides = {};

function docCell(submitted) {
  return submitted ? '<a href="#" class="showDocLink">SHOW IMG</a>' : '<span class="text-muted">To follow</span>';
}

function renderRows(applications) {
  const tbody = document.getElementById('applicationsTableBody');
  tbody.innerHTML = applications.map((app) => `
    <tr data-id="${app._id}">
      <td>${escapeHtml(app.name)}</td>
      <td>${escapeHtml(app.date)}</td>
      <td>${docCell(app.documents.form138)}</td>
      <td>${docCell(app.documents.psaBirthCert)}</td>
      <td>${docCell(app.documents.goodMoral)}</td>
      <td>${docCell(app.documents.math)}</td>
      <td>
        <button type="button" class="grc-approve-btn ${app.approval === 'approved' ? 'selected' : ''}" ${app.approval === 'declined' ? 'disabled' : ''}>APPROVE</button>
        <button type="button" class="grc-decline-btn ${app.approval === 'declined' ? 'selected' : ''}" ${app.approval === 'approved' ? 'disabled' : ''}>DECLINE</button>
      </td>
    </tr>
  `).join('');

  tbody.querySelectorAll('.showDocLink').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      bootstrap.Modal.getOrCreateInstance(document.getElementById('documentPreviewModal')).show();
    });
  });

  tbody.querySelectorAll('tr').forEach((row) => {
    const id = row.dataset.id;
    row.querySelector('.grc-approve-btn').addEventListener('click', async () => {
      const response = await apiService.approveApplication(id);
      if (response.success) applyLocalApprovalUpdate(id, 'approved');
    });
    row.querySelector('.grc-decline-btn').addEventListener('click', async () => {
      const response = await apiService.declineApplication(id);
      if (response.success) applyLocalApprovalUpdate(id, 'declined');
    });
  });
}

function applyLocalApprovalUpdate(id, approval) {
  approvalOverrides[id] = approval;
  const application = currentApplications.find((app) => app._id === id);
  if (application) application.approval = approval;
  renderRows(currentApplications);
}

async function loadApplications() {
  const filters = {
    name: document.getElementById('filterByName').value.trim(),
    date: document.getElementById('filterByDate').value,
  };
  const response = await apiService.getApplications(filters);
  if (response.success) {
    currentApplications = response.data.map((app) => ({
      ...app,
      approval: approvalOverrides[app._id] || app.approval,
    }));
    renderRows(currentApplications);
  }
}

document.addEventListener('components:allLoaded', () => {
  const tbody = document.getElementById('applicationsTableBody');
  if (!tbody) return;

  loadApplications();
  document.getElementById('filterByName').addEventListener('input', loadApplications);
  document.getElementById('filterByDate').addEventListener('change', loadApplications);
});
