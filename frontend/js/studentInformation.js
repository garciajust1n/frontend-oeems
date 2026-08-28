import { apiService } from './apiService.js';
import { validateRequiredFields } from './formValidation.js';
import { getCurrentApplicantId } from './session.js';

document.addEventListener('components:allLoaded', () => {
  const step1 = document.getElementById('studentInfoStep1');
  const step2 = document.getElementById('studentInfoStep2');
  const nextBtn = document.getElementById('studentInfoNextBtn');
  const submitBtn = document.getElementById('studentInfoSubmitBtn');
  if (!step1 || !step2) return;

  nextBtn.addEventListener('click', () => {
    if (!validateRequiredFields(step1)) return;
    step1.classList.remove('active');
    step2.classList.add('active');
  });

  submitBtn.addEventListener('click', async () => {
    if (!validateRequiredFields(step2)) return;
    const info = {
      sex: document.querySelector('input[name="sex"]:checked')?.value,
      birthday: document.getElementById('studentBirthday').value,
      phone: document.getElementById('studentPhone').value,
      region: document.getElementById('studentRegion').value,
      city: document.getElementById('studentCity').value,
      barangay: document.getElementById('studentBarangay').value,
      streetAddress: document.getElementById('studentStreetAddress').value,
      guardianName: document.getElementById('guardianName').value,
      guardianPhone: document.getElementById('guardianPhone').value,
    };
    const response = await apiService.submitStudentInformation(getCurrentApplicantId(), info);
    if (response.success) {
      window.location.href = '/pages/applicant/studentDashboardPage.html';
    }
  });
});
