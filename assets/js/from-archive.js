(() => {
  const box = document.querySelector('.rediscover');
  const links = [...box.querySelector('template').content.children];
  if (!links.length) return;
  const button = box.querySelector('button');
  const slot = box.querySelector('#old-story');
  // A stable pick for today's visits, then draw without replacement.
  const day = Math.floor(Date.now() / 86400000);
  let current = Math.floor(((day * 0.61803398875) % 1) * links.length);
  let pool = [];
  function show() {
    slot.replaceChildren(links[current].cloneNode(true));
  }
  button.hidden = links.length < 2;
  button.addEventListener('click', () => {
    if (!pool.length) pool = links.map((_, i) => i).filter(i => i !== current);
    current = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    show();
  });
  show();
  box.hidden = false;
})();
