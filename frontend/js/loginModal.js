import { apiService } from './apiService.js';

function switchModal(hideId, showId) {
  const hideEl = document.getElementById(hideId);
  const showEl = document.getElementById(showId);
  if (hideEl) bootstrap.Modal.getOrCreateInstance(hideEl).hide();
  if (showEl) bootstrap.Modal.getOrCreateInstance(showEl).show();
}

document.addEventListener('components:allLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  const loginError = document.getElementById('loginError');
  const showSignupLink = document.getElementById('showSignupLink');

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      loginError.style.display = 'none';
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value;
      const response = await apiService.applicantLogin(email, password);
      if (response.success) {
        window.location.href = '/pages/applicant/studentDashboardPage.html';
      } else {
        loginError.textContent = response.error;
        loginError.style.display = 'block';
      }
    });
  }

  if (showSignupLink) {
    showSignupLink.addEventListener('click', (event) => {
      event.preventDefault();
      switchModal('loginModal', 'signupModal');
    });
  }
});
