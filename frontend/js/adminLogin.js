import { apiService } from './apiService.js';

document.addEventListener('components:allLoaded', () => {
  const form = document.getElementById('adminLoginForm');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorEl = document.getElementById('adminLoginError');
    errorEl.style.display = 'none';
    const accountId = document.getElementById('adminAccountId').value.trim();
    const accessCode = document.getElementById('adminAccessCode').value.trim();
    const response = await apiService.adminLogin(accountId, accessCode);
    if (response.success) {
      window.location.href = '/pages/admin/quickViewPage.html';
    } else {
      errorEl.textContent = response.error;
      errorEl.style.display = 'block';
    }
  });
});
