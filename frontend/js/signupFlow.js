import { apiService } from './apiService.js';
import { validateRequiredFields } from './formValidation.js';

let signupEmail = '';

export function setSignupEmail(email) {
  signupEmail = email;
}

export function getSignupEmail() {
  return signupEmail;
}

function switchModal(hideId, showId) {
  const hideEl = document.getElementById(hideId);
  const showEl = document.getElementById(showId);
  if (hideEl) bootstrap.Modal.getOrCreateInstance(hideEl).hide();
  if (showEl) bootstrap.Modal.getOrCreateInstance(showEl).show();
}

document.addEventListener('components:allLoaded', () => {
  const signupForm = document.getElementById('signupForm');
  const signupError = document.getElementById('signupError');
  const showLoginFromSignupLink = document.getElementById('showLoginFromSignupLink');

  if (signupForm) {
    signupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      signupError.style.display = 'none';
      const email = document.getElementById('signupEmail').value.trim();
      const response = await apiService.requestOtp(email);
      if (response.success) {
        setSignupEmail(email);
        document.dispatchEvent(new CustomEvent('signup:otpRequested', { detail: { email } }));
        switchModal('signupModal', 'otpModal');
      } else {
        signupError.textContent = response.error;
        signupError.style.display = 'block';
      }
    });
  }

  if (showLoginFromSignupLink) {
    showLoginFromSignupLink.addEventListener('click', (event) => {
      event.preventDefault();
      switchModal('signupModal', 'loginModal');
    });
  }

  const accountSetupForm = document.getElementById('accountSetupForm');
  const accountSetupError = document.getElementById('accountSetupError');
  if (accountSetupForm) {
    accountSetupForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      accountSetupError.style.display = 'none';
      if (!validateRequiredFields(accountSetupForm)) return;
      const password = document.getElementById('accountPassword').value;
      const confirmPassword = document.getElementById('accountConfirmPassword').value;
      if (password !== confirmPassword) {
        accountSetupError.textContent = 'Passwords do not match.';
        accountSetupError.style.display = 'block';
        return;
      }
      const response = await apiService.accountSetup({
        email: getSignupEmail(),
        lastName: document.getElementById('accountLastName').value.trim(),
        givenName: document.getElementById('accountGivenName').value.trim(),
        middleName: document.getElementById('accountMiddleName').value.trim(),
        password,
        confirmPassword,
      });
      if (response.success) {
        window.location.href = '/pages/applicant/studentInformationPage.html';
      } else {
        accountSetupError.textContent = response.error;
        accountSetupError.style.display = 'block';
      }
    });
  }
});
