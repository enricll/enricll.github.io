(() => {
  const marker = document.querySelector('.read-progress');
  const bar = document.createElement('div');
  bar.className = 'read-line';
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);
  let pending = false;
  function paint() {
    pending = false;
    const distance = marker.getBoundingClientRect().top + scrollY - innerHeight;
    const fraction = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
    bar.style.transform = 'scaleX(' + fraction + ')';
  }
  function queue() {
    if (!pending) requestAnimationFrame(paint);
    pending = true;
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  if (window.ResizeObserver) new ResizeObserver(queue).observe(marker.closest('article'));
  paint();
})();
