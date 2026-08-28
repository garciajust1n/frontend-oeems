import { apiService } from './apiService.js';
import { getCurrentUserEmail, clearToken } from './session.js';

document.addEventListener('component:loaded', (event) => {
  if (!event.detail.name.endsWith('applicantSidebar.html')) return;

  const nameEl = document.getElementById('applicantSidebarName');
  const emailEl = document.getElementById('applicantSidebarEmail');
  emailEl.textContent = getCurrentUserEmail() || '—';
  nameEl.textContent = 'Loading...';

  (async () => {
    const response = await apiService.getMyProfile();
    if (response.success) {
      const fullName = `${response.data.givenName || ''} ${response.data.lastName || ''}`.trim();
      nameEl.textContent = fullName || response.data.email;
      emailEl.textContent = response.data.email;
    } else {
      nameEl.textContent = 'My Account';
    }
  })();

  const reportProblemLink = document.getElementById('reportProblemLink');
  if (reportProblemLink) {
    reportProblemLink.addEventListener('click', (evt) => {
      evt.preventDefault();
      alert('A staff member will reach out to you shortly regarding your report.');
    });
  }

  const logoutLink = document.getElementById('applicantLogoutLink');
  if (logoutLink) {
    logoutLink.addEventListener('click', () => {
      clearToken();
      localStorage.removeItem('oeemsScheduleDone');
      localStorage.removeItem('oeemsDocsDone');
    });
  }
});
