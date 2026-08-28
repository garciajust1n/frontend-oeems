function highlightActiveLink() {
  const currentPage = window.location.pathname.split('/').pop();
  document.querySelectorAll('.grc-admin-nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.page === currentPage);
  });
}

function startClock() {
  const timeEl = document.getElementById('adminClockTime');
  const dayEl = document.getElementById('adminClockDay');
  const dateEl = document.getElementById('adminClockDate');
  const sessionEl = document.getElementById('adminSessionTime');
  if (!timeEl) return;

  const sessionStart = Date.now();
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

  function tick() {
    const now = new Date();
    timeEl.textContent = now.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', hour12: true });
    dayEl.textContent = dayNames[now.getDay()];
    dateEl.textContent = now.toLocaleDateString('en-PH', { month: '2-digit', day: '2-digit', year: 'numeric' });

    const elapsedSeconds = Math.floor((Date.now() - sessionStart) / 1000);
    const hh = String(Math.floor(elapsedSeconds / 3600)).padStart(2, '0');
    const mm = String(Math.floor((elapsedSeconds % 3600) / 60)).padStart(2, '0');
    const ss = String(elapsedSeconds % 60).padStart(2, '0');
    sessionEl.textContent = `${hh}:${mm}:${ss}`;
  }

  tick();
  setInterval(tick, 1000);
}

function decodeJwtPayload(token) {
  try {
    const payloadBase64 = token.split('.')[1];
    const normalized = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(normalized));
  } catch (error) {
    return null;
  }
}

function displayAdminUser() {
  const userNameEl = document.getElementById('adminUserName');
  if (!userNameEl) return;
  const token = localStorage.getItem('oeemsToken');
  const payload = token ? decodeJwtPayload(token) : null;
  userNameEl.textContent = payload && payload.accountId ? `ACCT ${payload.accountId}` : 'ADMIN';
}

document.addEventListener('components:allLoaded', () => {
  highlightActiveLink();
  startClock();
  displayAdminUser();

  const logoutBtn = document.getElementById('adminLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('oeemsToken');
      window.location.href = '/pages/admin/adminLoginPage.html';
    });
  }
});
