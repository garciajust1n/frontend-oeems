document.addEventListener('component:loaded', (event) => {
  if (!event.detail.name.endsWith('navigationBar.html')) return;

  const toggler = document.getElementById('grcNavToggler');
  const togglerIcon = document.getElementById('grcNavTogglerIcon');
  const collapseEl = document.getElementById('grcNavCollapse');
  if (!toggler || !togglerIcon || !collapseEl) return;

  collapseEl.addEventListener('shown.bs.collapse', () => {
    togglerIcon.classList.remove('bi-list');
    togglerIcon.classList.add('bi-x-lg');
  });
  collapseEl.addEventListener('hidden.bs.collapse', () => {
    togglerIcon.classList.remove('bi-x-lg');
    togglerIcon.classList.add('bi-list');
  });

  collapseEl.querySelectorAll('a.nav-link:not(.dropdown-toggle)').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth < 992 && collapseEl.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
    });
  });
});
