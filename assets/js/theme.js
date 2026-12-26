(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.switch-mode');
  const system = matchMedia('(prefers-color-scheme: dark)');
  function render() {
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
    root.classList.toggle('night', dark);
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? 'Activa el mode clar' : 'Activa el mode fosc';
  }
  render();
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.classList.contains('night') ? 'light' : 'dark';
    try { localStorage.setItem('enric-theme', root.dataset.theme); } catch (_) {}
    render();
  });
  if (system.addEventListener) system.addEventListener('change', render);
})();
