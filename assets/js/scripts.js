(() => {
  const initials = document.querySelectorAll('.dropcap');
  if (initials.length && window.Dropcap) window.Dropcap.layout(initials, 2);
})();
