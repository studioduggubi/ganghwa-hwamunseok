(() => {
  const controls = document.querySelector('.area-places');
  const frame = document.querySelector('#area-frame');
  const caption = document.querySelector('#area-location');
  if (!controls || !frame || !caption) return;
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      controls.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      caption.textContent = button.textContent;
      frame.title = button.textContent + ' 위치';
      frame.src = button.dataset.mapUrl;
    });
  }
  controls.hidden = false;
})();
