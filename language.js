(() => {
  const print = document.querySelector('#workshop-print');
  if (print) {
    print.hidden = false;
    print.addEventListener('click', () => window.print());
  }
  const picker = document.querySelector('.site-language');
  if (!picker) return;
  const summary = picker.querySelector('summary');
  document.addEventListener('click', event => {
    if (picker.open && !picker.contains(event.target)) picker.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.open) {
      picker.open = false;
      summary.focus();
    }
  });
  function retarget() {
    for (const link of picker.querySelectorAll('a')) {
      const target = new URL(link.href);
      target.search = location.search;
      target.hash = location.hash;
      link.href = target.href;
    }
  }
  retarget();
  addEventListener('hashchange', retarget);
})();
