async function includeHtmlPartials() {
  const includeTargets = Array.from(document.querySelectorAll('[data-include]'));

  await Promise.all(includeTargets.map(async (el) => {
    const url = el.getAttribute('data-include');
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to load partial: ${url} (${response.status})`);
      }
      const html = await response.text();
      el.innerHTML = html;
      document.dispatchEvent(new CustomEvent('component:loaded', {
        detail: { name: url, target: el },
      }));
    } catch (error) {
      console.error(error);
      el.innerHTML = `<!-- failed to load ${url} -->`;
    }
  }));

  document.dispatchEvent(new CustomEvent('components:allLoaded'));
}

document.addEventListener('DOMContentLoaded', () => {
  includeHtmlPartials();
});
