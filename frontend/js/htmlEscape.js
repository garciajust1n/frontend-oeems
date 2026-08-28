// Escapes a value for safe interpolation into innerHTML template strings.
// Used anywhere DB/user-sourced text (applicant names, question text, etc.) is
// interpolated into innerHTML instead of set via textContent.
export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
