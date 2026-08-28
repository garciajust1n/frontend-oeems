import { apiService } from './apiService.js';
import { getSignupEmail } from './signupFlow.js';

function switchModal(hideId, showId) {
  const hideEl = document.getElementById(hideId);
  const showEl = document.getElementById(showId);
  if (hideEl) bootstrap.Modal.getOrCreateInstance(hideEl).hide();
  if (showEl) bootstrap.Modal.getOrCreateInstance(showEl).show();
}

document.addEventListener('components:allLoaded', () => {
  const digitInputs = Array.from(document.querySelectorAll('.otp-digit'));
  const otpError = document.getElementById('otpError');
  const otpEmailDisplay = document.getElementById('otpEmailDisplay');
  const otpVerifyBtn = document.getElementById('otpVerifyBtn');
  const resendOtpLink = document.getElementById('resendOtpLink');
  const otpVerifyStep = document.getElementById('otpVerifyStep');
  const otpSuccessStep = document.getElementById('otpSuccessStep');
  const proceedToAccountSetupBtn = document.getElementById('proceedToAccountSetupBtn');

  if (!digitInputs.length) return;

  document.addEventListener('signup:otpRequested', (event) => {
    if (otpEmailDisplay) otpEmailDisplay.textContent = event.detail.email;
    otpVerifyStep.classList.remove('d-none');
    otpSuccessStep.classList.add('d-none');
    digitInputs.forEach((input) => { input.value = ''; });
    digitInputs[0].focus();
  });

  digitInputs.forEach((input, index) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '');
      if (input.value && index < digitInputs.length - 1) {
        digitInputs[index + 1].focus();
      }
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && index > 0) {
        digitInputs[index - 1].focus();
      }
    });
  });

  if (otpVerifyBtn) {
    otpVerifyBtn.addEventListener('click', async () => {
      otpError.style.display = 'none';
      const code = digitInputs.map((input) => input.value).join('');
      const response = await apiService.verifyOtp(getSignupEmail(), code);
      if (response.success) {
        otpVerifyStep.classList.add('d-none');
        otpSuccessStep.classList.remove('d-none');
      } else {
        otpError.textContent = response.error;
        otpError.style.display = 'block';
      }
    });
  }

  if (resendOtpLink) {
    resendOtpLink.addEventListener('click', async (event) => {
      event.preventDefault();
      await apiService.requestOtp(getSignupEmail());
      resendOtpLink.textContent = 'Code sent!';
      setTimeout(() => { resendOtpLink.textContent = 'Resend the Code'; }, 3000);
    });
  }

  if (proceedToAccountSetupBtn) {
    proceedToAccountSetupBtn.addEventListener('click', () => {
      switchModal('otpModal', 'accountSetupModal');
    });
  }
});
