// Each moving mask follows a stroke. Only the original identity vector supplies visible ink.
(() => {
  const svg = document.querySelector('.name-signature');
  if (!svg) return;
  const paths = Array.from(svg.querySelector('.ink').children);
  const ns = svg.namespaceURI;
  const defs = document.createElementNS(ns,'defs');
  svg.prepend(defs);
  const motions = [];
  let cursor = 0;
  const trace = (index, ...lines) => {
    const shape = paths[index];
    const mask = document.createElementNS(ns,'mask');
    mask.id = 'ganghwa-pen-'+index;
    mask.setAttribute('maskUnits','userSpaceOnUse');
    for (const [key,val] of Object.entries({x:0,y:0,width:1852,height:414})) mask.setAttribute(key,val);
    defs.append(mask);
    if (!lines.length) {
      const {x,y,width:w,height:h} = shape.getBBox();
      lines.push(w>=h ? 'M'+(x-1)+' '+(y+h/2)+'h'+(w+2) : 'M'+(x+w/2)+' '+(y-1)+'v'+(h+2));
    }
    for (const d of lines) {
      const line = document.createElementNS(ns,'path');
      for(const [key,v] of Object.entries({d,stroke:'white',fill:'none','stroke-width':25,'stroke-linecap':'round','stroke-linejoin':'round'}))line.setAttribute(key,v);
      mask.append(line);
      const len = line.getTotalLength();
      const duration = Math.max(45,len+16);
      line.style.strokeDasharray = len+' '+(len+30);
      motions.push({line,start:cursor,len,duration});
      cursor += duration*(index>=43?.78:.62);
    }
    return {shape,mask};
  };
  // Crown, rim and crossed strings of the gat.
  const steps = [
    trace(45,'M220 57H341','M245 34L214 248','M315 34L346 248','M196 225H365'),
    trace(43,'M206 204C47 210 47 245 201 252'),
    trace(44,'M354 204C513 210 513 245 359 252'),
    trace(46,'M201 266L453 329','M359 266L106 329'),
    // 강 · 화 · 도 · 령
    trace(15),trace(16),trace(17),trace(7),trace(3,'M581 219a33 32 0 1 0 .1 0'),
    trace(6),trace(10),trace(23,'M698 167C669 223 773 224 743 167'),trace(21),trace(8),trace(13),trace(18),
    trace(11),trace(14),trace(12),trace(20),trace(9),
    trace(0,'M1023 144H1092V180'),trace(4,'M1079 170H1026V209'),trace(5),trace(19),trace(22),trace(1),trace(2,'M1113 219a33 32 0 1 0 .1 0'),
    // 화 · 문 · 석
    trace(24),trace(26),trace(30,'M1267 167C1238 223 1342 224 1312 167'),trace(29),trace(25),trace(27),trace(28),
    trace(32,'M1444 127V172H1548'),trace(40,'M1457 137H1561V183'),trace(33),trace(41),trace(35),trace(34),
    trace(37,'M1676 128L1614 207'),trace(42,'M1673 149L1722 208'),trace(31),trace(39),trace(36),trace(38)
  ];
  const end = motions.at(-1).start+motions.at(-1).duration;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0, enabled=false, previous=-1;
  function draw(){
    raf=0;
    const r=svg.getBoundingClientRect();
    const distance = Math.max(1,innerHeight*(innerWidth<=830 ? .25 : .39));
    const progress = reduced.matches || document.body.classList.contains('motion-reduced') ? 1 :
      Math.min(1,Math.max(0,(innerHeight*.97-r.top)/distance));
    if(progress===previous)return;
    previous=progress;
    // Compensate for subpixel scroll rounding at the completed position.
    const animate = progress < 1 - 1/distance;
    if(animate!==enabled){
      enabled=animate;
      for(const {shape,mask} of steps) {
        if(animate)shape.setAttribute('mask','url(#'+mask.id+')');
        else shape.removeAttribute('mask');
      }
    }
    if(!animate)return;
    for(const {line,start,duration,len} of motions) {
      const part=Math.max(0,Math.min(1,(progress*end-start)/duration));
      line.style.strokeDashoffset=(len+14)*(1-part);
      line.style.visibility=part===0?'hidden':'visible';
    }
  }
  function request(){if(!raf)raf=requestAnimationFrame(draw)}
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
  addEventListener('pageshow',request);addEventListener('load',request);
  reduced.addEventListener('change',request);
  new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['class']});
  new ResizeObserver(request).observe(document.querySelector('#brand-name'));
  document.fonts.ready.then(request);draw();
})();
