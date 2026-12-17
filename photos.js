(() => {
  const motion = window.GanghwaMotion;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('motion-reduced');
  document.querySelectorAll('.field-view').forEach(b => {
    b.addEventListener('click', () => motion?.openViewer(b.querySelector('img'), b));
  });
  document.querySelectorAll('.crop-link').forEach(b=>{
    b.addEventListener('click',()=>{
      const img=new Image();
      img.src=b.dataset.image;
      img.alt=b.getAttribute('aria-label');
      motion?.openViewer(img,b);
    });
  });
  for (const card of document.querySelectorAll('.field-card')) {
    const photo = card.querySelector('.field-view');
    const img = photo.querySelector('img');
    const steps = card.querySelectorAll('[data-label]');
    steps.forEach(step => step.addEventListener('click', () => {
      if (step.getAttribute('aria-pressed') === 'true') return;
      img.src = step.dataset.image;
      img.alt = step.dataset.label;
      photo.setAttribute('aria-label', img.alt + ' 크게 보기');
      steps.forEach(other => other.setAttribute('aria-pressed', String(step === other)));
      const text = card.querySelector('output');
      if (text) text.textContent = img.alt;
    }));
  }
  const album = document.querySelector('.field-album');
  if (!album) return;
  const stage = album.querySelector('.detail-image-stage');
  const img = stage.querySelector('img');
  const rail = album.querySelector('.photo-choices');
  const thumbs = [...rail.querySelectorAll('button')];
  rail.style.setProperty('--strip', 'url("' + rail.dataset.image + '")');
  const number = album.querySelector('.album-index'), caption = album.querySelector('.album-description');
  const index = () => thumbs.findIndex(b => b.getAttribute('aria-pressed') === 'true');
  const show = (i, focus = false) => {
    const btn = thumbs[(i + thumbs.length) % thumbs.length];
    btn.click();
    if (focus) btn.focus({preventScroll:true});
  };
  thumbs.forEach((btn, n) => {
    btn.addEventListener('click', () => {
      number.textContent = String(n+1).padStart(2,'0') + ' / ' + String(thumbs.length).padStart(2,'0');
      caption.textContent = btn.dataset.caption || btn.dataset.alt;
      const left=btn.getBoundingClientRect().left-rail.getBoundingClientRect().left;
      if(left < 0 || left + btn.offsetWidth > rail.clientWidth)
        rail.scrollBy({left:left - (rail.clientWidth-btn.offsetWidth)/2,behavior:reduced()?'instant':'smooth'});
    });
  });
  album.querySelectorAll('[data-shift]').forEach(b => b.addEventListener('click', () => show(index() + Number(b.dataset.shift))));
  album.addEventListener('keydown', e => {
    const delta = {ArrowLeft:-1, ArrowRight:1}[e.key];
    if (!delta || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    show(index()+delta, rail.contains(e.target));
  });
  let start, suppress = false;
  stage.addEventListener('pointerdown', e => {
    suppress=false;
    if (e.target.closest('button') || !e.isPrimary || e.button!==0) return;
    start={x:e.clientX,y:e.clientY};
  });
  stage.addEventListener('pointercancel', () => start=null);
  stage.addEventListener('pointerup', e => {
    if(!start) return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)>40 && Math.abs(dx)>1.4*Math.abs(dy)) {
      suppress=true;show(index()+(dx<0?1:-1));
    }
  });
  img.draggable=false;
  img.addEventListener('click',()=>{if(!suppress)stage.querySelector('.texture-open')?.click()});
})();
