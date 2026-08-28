import { apiService } from './apiService.js';

function renderDonut(canvasId, labels, values) {
  new Chart(document.getElementById(canvasId), {
    type: 'doughnut',
    data: { labels, datasets: [{ data: values, backgroundColor: ['#AB0A0A', '#00BF63'] }] },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } } },
  });
}

document.addEventListener('components:allLoaded', async () => {
  const container = document.getElementById('systemStatusContent');
  if (!container) return;

  const response = await apiService.getSystemStatus();
  if (!response.success) return;
  const status = response.data;

  renderDonut('sysStudentStorageDonut', ['Used', 'Available'], [status.studentResultsStorage.usedPct, status.studentResultsStorage.availablePct]);
  renderDonut('sysAccountsStorageDonut', ['Created', 'Available'], [status.accountsStorage.createdPct, status.accountsStorage.availablePct]);
  renderDonut('sysOeesUsersDonut', ['Offline', 'Online'], [status.oeesUsers.offlinePct, status.oeesUsers.onlinePct]);
  renderDonut('sysAdmissionUsersDonut', ['Offline', 'Online'], [status.admissionUsers.offlinePct, status.admissionUsers.onlinePct]);

  document.getElementById('sysStudentCapacity').textContent = `${status.studentResultsStorage.capacityTB} TB`;
  document.getElementById('sysStudentUsed').textContent = `${status.studentResultsStorage.usedGB.toLocaleString()} GB`;
  document.getElementById('sysStudentAvailable').textContent = `${status.studentResultsStorage.availableGB.toLocaleString()} GB`;
  document.getElementById('sysAccountsCapacity').textContent = `${status.accountsStorage.capacityTB} TB`;
  document.getElementById('sysAccountsUsed').textContent = `${status.accountsStorage.usedGB.toLocaleString()} GB`;
  document.getElementById('sysAccountsAvailable').textContent = `${status.accountsStorage.availableGB.toLocaleString()} GB`;

  document.getElementById('sysDeviceName').textContent = status.device.name;
  document.getElementById('sysDeviceIp').textContent = status.device.ip;
  document.getElementById('sysDeviceStatus').textContent = status.device.status;

  document.getElementById('sysUserName').textContent = status.user.name;
  document.getElementById('sysUserStatus').textContent = status.user.status;
  document.getElementById('sysUserLoggedIn').textContent = status.user.loggedInAgo;
  document.getElementById('sysUserAccountId').textContent = status.user.accountId;
  document.getElementById('sysUserContact').textContent = `${status.user.contact} | ${status.user.email}`;
  document.getElementById('sysUserRole').textContent = status.user.role;
});
