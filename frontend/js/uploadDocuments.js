import { apiService } from './apiService.js';
import { getCurrentApplicantId } from './session.js';

const REQUIRED_DOCS = ['form138', 'goodMoral', 'picture2x2'];

function wireUploadRow(docKey) {
  const input = document.getElementById(`${docKey}Input`);
  const filenameEl = document.getElementById(`${docKey}Filename`);
  input.addEventListener('change', () => {
    filenameEl.textContent = input.files.length ? input.files[0].name : 'No file selected';
  });
}

document.addEventListener('components:allLoaded', () => {
  const applyBtn = document.getElementById('applyDocumentsBtn');
  if (!applyBtn) return;

  REQUIRED_DOCS.forEach(wireUploadRow);

  applyBtn.addEventListener('click', async () => {
    const errorEl = document.getElementById('uploadDocumentsError');
    errorEl.style.display = 'none';

    const documents = {};
    let allSelected = true;
    REQUIRED_DOCS.forEach((docKey) => {
      const input = document.getElementById(`${docKey}Input`);
      if (!input.files.length) allSelected = false;
      documents[docKey] = input.files.length ? input.files[0] : null;
    });

    if (!allSelected) {
      errorEl.textContent = 'Please attach all three required documents before applying.';
      errorEl.style.display = 'block';
      return;
    }

    const response = await apiService.submitDocuments(getCurrentApplicantId(), documents);
    if (response.success) {
      localStorage.setItem('oeemsDocsDone', 'true');
      window.location.href = '/pages/applicant/myApplicationPage.html';
    } else {
      errorEl.textContent = response.error || 'Something went wrong uploading your documents. Please try again.';
      errorEl.style.display = 'block';
    }
  });
});
