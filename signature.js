// Only a moving pen reveals the official outlines. No faded copy underneath.
(() => {
  const svg = document.querySelector('#brand-name .name-signature');
  if (!svg) return;
  const panel = svg.closest('#brand-name');
  const shapes = [...svg.querySelector('.ink').children];
  const ns = svg.namespaceURI;
  const defs = document.createElementNS(ns, 'defs');
  svg.prepend(defs);

  // Each tuple is the pen-down time (ms), stroke duration and optional centreline.
  // The straight pieces follow their own long axis. Bends stay in a single stroke.
  const masks = new Map();
  const strokes = [];
  function pen(id, start, duration, d) {
    const shape = shapes[id];
    let mask = masks.get(shape);
    if (!mask) {
      mask = document.createElementNS(ns, 'mask');
      mask.id = 'ganghwa-pen-' + id;
      defs.append(mask);
      masks.set(shape, mask);
    }
    if (!d) {
      const {x, y, width:w, height:h} = shape.getBBox();
      d = w >= h ? 'M'+x+' '+(y+h/2)+'h'+w : 'M'+(x+w/2)+' '+y+'v'+h;
    }
    const line = document.createElementNS(ns, 'path');
    line.setAttribute('d', d);
    line.setAttribute('fill', 'none');
    line.setAttribute('stroke', 'white');
    line.setAttribute('stroke-width', '24');
    line.setAttribute('stroke-linejoin', 'round');
    // A square-cut leading edge keeps the small strokes from popping in as dots.
    line.setAttribute('stroke-linecap', 'butt');
    line.setAttribute('pathLength', '1');
    line.style.strokeDasharray = '1.001 2';
    mask.append(line);
    strokes.push({line, start, duration});
  }

  // Each letter picks up the previous letter's movement while its own strokes
  // retain their directions. Times are relative to the start of that letter.
  function glyph(at, lines) {
    for (const [id, delay, length, d] of lines) pen(id, at + delay, length, d);
  }
  // 갓 — the sides overlap, then the brim and the crossing ties.
  glyph(0, [
    [45,  0,132,'M218 57H342'],
    [45, 86,174,'M245 34L214 248'],
    [45,140,178,'M315 34L346 248'],
    [45,256,143,'M195 225H366'],
    [43,301,187,'M210 204C52 211 37 242 203 252'],
    [44,354,187,'M350 204C508 211 523 242 357 252'],
    [46,488,165,'M201 266L453 328'],
    [46,556,165,'M359 266L106 328']
  ]);

  function hwa(at, ids, x) {
    const [dot, bar, curve, stem, base, upright, tick] = ids;
    glyph(at, [
      [dot,0,62], [bar,45,112],
      [curve,133,156,'M'+(x-20)+' 164c-34 62 74 62 40 0'],
      [stem,274,54], [base,312,135], [upright,395,172], [tick,534,67]
    ]);
  }

  // An even cadence, with a little more space at the word break.
  glyph(236, [ // 강
    [15,0,125], [16,101,91], [17,187,151], [7,293,62],
    [3,344,248,'M581.4 219a33 32 0 1 0 0 64a33 32 0 1 0 0 -64']
  ]);
  hwa(368, [6,10,23,21,8,13,18], 720.6);
  glyph(498, [ // 도
    [11,0,161], [14,142,90], [12,218,131], [20,330,58], [9,380,202]
  ]);
  glyph(624, [ // 령
    [0,0,127,'M1024 144H1092V180'],
    [4,103,106,'M1079 170H1026V209'],
    [5,197,83], [19,242,59], [22,297,59], [1,322,117],
    [2,406,225,'M1113.4 219a33 32 0 1 0 0 64a33 32 0 1 0 0 -64']
  ]);
  hwa(784, [24,26,30,29,25,27,28], 1289.2);
  glyph(908, [ // 문
    [32,0,161,'M1444 127V172H1548'],
    [40,97,158,'M1457 137H1561V183'],
    [33,231,158], [41,361,55], [35,400,78], [34,466,143]
  ]);
  glyph(1028, [ // 석
    [37,0,137,'M1676 126L1616 205'],
    [42,104,112,'M1673 149L1719 207'],
    [31,210,60], [39,258,133], [36,375,151], [38,505,113]
  ]);

  const end = Math.max(...strokes.map(s => s.start + s.duration));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(1, Math.max(0,n));
  const ease = t => t*t*(3-2*t);
  let raf = 0, lastTick = null, time = 0, previous = end;

  function paint(ms) {
    if (previous === ms) return;
    if (previous === end) {
      for (const [shape,mask] of masks) shape.setAttribute('mask','url(#'+mask.id+')');
    }
    previous = ms;
    if (ms === end) {
      for (const shape of shapes) shape.removeAttribute('mask');
      return;
    }
    for (const stroke of strokes) {
      const t = clamp((ms-stroke.start)/stroke.duration);
      if (stroke.previous === t) continue;
      stroke.previous = t;
      stroke.line.style.visibility = t === 0 ? 'hidden' : 'visible';
      stroke.line.style.strokeDashoffset = 1.001 * (1 - (.35*t + .65*ease(t)));
    }
  }

  function draw(now) {
    raf = 0;
    if (reduced.matches || document.body.classList.contains('motion-reduced')) {
      panel.style.removeProperty('--name-photo-offset');
      time = end; lastTick = null; paint(end);
      return;
    }
    const r = panel.getBoundingClientRect();
    const h = innerHeight;
    if (r.top >= h) {
      lastTick = null; time = 0; paint(0);
      return;
    }
    if (r.bottom <= 0) {
      time = end; paint(end);
      return;
    }
    const depth = clamp((h-r.top)/(h+r.height));
    panel.style.setProperty('--name-photo-offset',((depth-.5)*10).toFixed(3)+'%');
    if (time === end) return;
    const box = svg.getBoundingClientRect();
    // Start as the first strokes enter the viewport. Pausing never strands a fragment.
    const entry = box.top + box.height*.62;
    if (lastTick === null && entry > h) { paint(0); return; }
    const dt = lastTick === null ? 0 : Math.max(0,now-lastTick);
    lastTick = now;
    const lead = clamp((h-entry)/(.60*h));
    time = Math.min(end, time + dt*(1 + .08*lead));
    paint(time);
    if (time < end) request();
  }
  function request(){ if (!raf) raf=requestAnimationFrame(draw); }
  addEventListener('scroll',request,{passive:true});
  addEventListener('resize',request);
  addEventListener('pageshow',request);
  reduced.addEventListener('change',request);
  new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});
  new ResizeObserver(request).observe(panel);
  document.fonts.ready.then(request);
  draw(performance.now());
})();
