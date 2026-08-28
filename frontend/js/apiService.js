import { getToken, setToken, clearToken } from './session.js';

function getBackendUrl() {
  return (window.__ENV__ && window.__ENV__.BACKEND_URL) || 'http://localhost:8000';
}

async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData) && options.body) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${getBackendUrl()}${path}`, { ...options, headers });
    return await response.json();
  } catch (error) {
    return { success: false, data: null, error: error.message };
  }
}

export const apiService = {
  async adminLogin(accountId, accessCode) {
    const result = await apiFetch('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ accountId, accessCode }),
    });
    if (result.success) setToken(result.data.token);
    return result;
  },

  async applicantLogin(email, password) {
    const result = await apiFetch('/api/auth/applicant/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (result.success) setToken(result.data.token);
    return result;
  },

  async requestOtp(email) {
    return apiFetch('/api/auth/applicant/request-otp', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async verifyOtp(email, code) {
    return apiFetch('/api/auth/applicant/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ email, code }),
    });
  },

  async accountSetup({ email, lastName, givenName, middleName, password, confirmPassword }) {
    const result = await apiFetch('/api/auth/applicant/account-setup', {
      method: 'POST',
      body: JSON.stringify({ email, lastName, givenName, middleName, password, confirmPassword }),
    });
    if (result.success) setToken(result.data.token);
    return result;
  },

  async getMyProfile() {
    return apiFetch('/api/auth/applicant/me');
  },

  async getApplications(filters = {}) {
    const params = new URLSearchParams();
    if (filters.name) params.set('name', filters.name);
    if (filters.date) params.set('date', filters.date);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch(`/api/applications${query}`);
  },

  async approveApplication(id) {
    return apiFetch(`/api/applications/${id}/approve`, { method: 'PATCH' });
  },

  async declineApplication(id) {
    return apiFetch(`/api/applications/${id}/decline`, { method: 'PATCH' });
  },

  async getSchedule() {
    return apiFetch('/api/schedule');
  },

  // applicantId is inferred from the JWT server-side; kept as a parameter only so this
  // method's call sites don't need to change shape.
  async bookExamSlot(applicantId, day, batchId) {
    return apiFetch('/api/applications/book-slot', {
      method: 'POST',
      body: JSON.stringify({ day, batchId }),
    });
  },

  // documents is now an object of File objects (not filename strings) — uploadDocuments.js
  // passes input.files[0] directly for each key.
  async submitDocuments(applicantId, documents) {
    const formData = new FormData();
    Object.entries(documents).forEach(([key, file]) => {
      if (file) formData.append(key, file);
    });
    return apiFetch(`/api/applications/${applicantId}/documents`, {
      method: 'POST',
      body: formData,
    });
  },

  // applicantId is inferred from the JWT server-side; kept as a parameter only so this
  // method's call sites don't need to change shape.
  async submitStudentInformation(applicantId, info) {
    return apiFetch('/api/auth/applicant/student-info', {
      method: 'PUT',
      body: JSON.stringify(info),
    });
  },

  // applicantId is inferred from the JWT server-side; kept as a parameter only so this
  // method's call sites don't need to change shape.
  async submitExam(applicantId, answers) {
    return apiFetch('/api/exam/submit', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
  },

  async saveScheduleBatches(dates, batches) {
    return apiFetch('/api/schedule', {
      method: 'PUT',
      body: JSON.stringify({ dates, batches }),
    });
  },

  // Admin questionnaire-builder use only — returns full questions including
  // correctIndex. Applicants taking the exam must use getExamQuestions() instead.
  async getQuestionnaire() {
    return apiFetch('/api/questionnaire');
  },

  // Applicant-facing: returns only scorable questions with the answer key
  // (correctIndex) stripped server-side.
  async getExamQuestions() {
    return apiFetch('/api/exam/questions');
  },

  // question.id is always already present by the time this is called (the questionnaire
  // builder assigns it client-side on "Add Question"), so this always PUTs — the backend's
  // PUT endpoint upserts (creates if the id doesn't exist yet, updates if it does).
  async saveQuestion(categoryKey, question) {
    return apiFetch(`/api/questionnaire/${categoryKey}/questions/${question.id}`, {
      method: 'PUT',
      body: JSON.stringify(question),
    });
  },

  async deleteQuestion(categoryKey, questionId) {
    return apiFetch(`/api/questionnaire/${categoryKey}/questions/${questionId}`, { method: 'DELETE' });
  },

  async getResults() {
    return apiFetch('/api/results');
  },

  async notifyResult(id, status) {
    return apiFetch(`/api/results/${id}/notify`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async getFacilities() {
    return apiFetch('/api/facilities');
  },

  async getQuickViewCharts() {
    return apiFetch('/api/dashboard/quick-view-charts');
  },

  async getSystemStatus() {
    return apiFetch('/api/dashboard/system-status');
  },

  logout() {
    clearToken();
  },
};
