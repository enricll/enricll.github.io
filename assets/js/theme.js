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

(() => {
  const button = document.querySelector('.menu-button');
  const menu = document.getElementById('main-nav');
  if (!button || !menu) return;
  const mobile = matchMedia('(max-width: 799px)');
  function render(open = false) {
    button.hidden = !mobile.matches;
    menu.hidden = mobile.matches && !open;
    button.setAttribute('aria-expanded', String(mobile.matches && open));
  }
  render();
  button.addEventListener('click', () => render(menu.hidden));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && !menu.hidden) {
      render();
      button.focus();
    }
  });
  window.addEventListener('pageshow', () => render());
  if (mobile.addEventListener) mobile.addEventListener('change', () => render());
  else mobile.addListener(() => render());
})();
