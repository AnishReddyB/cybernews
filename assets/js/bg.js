/* Neon particle network background
   Lightweight canvas drawing: moving nodes with connecting lines
   Colors match neon theme. Non-blocking, auto-resizes. */
(function(){
  const canvas = document.createElement('canvas');
  canvas.className = 'bg-canvas';
  document.documentElement.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let DPR = Math.max(1, window.devicePixelRatio || 1);
  let width = 0, height = 0;

  const cfg = {
    count: 60,
    maxConn: 4,
    speed: 0.2,
    radius: 1.6,
    lineWidth: 0.9,
    colors: ['rgba(0,224,255,0.85)','rgba(255,59,209,0.72)','rgba(194,123,255,0.72)'],
    bgAlpha: 0.08,
    connectDist: 140
  };

  const nodes = [];

  function resize(){
    DPR = Math.max(1, window.devicePixelRatio || 1);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * DPR);
    canvas.height = Math.floor(height * DPR);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
  }

  function rand(min, max){ return Math.random() * (max - min) + min }

  function init(){
    resize();
    nodes.length = 0;
    for(let i=0;i<cfg.count;i++){
      nodes.push({
        x: rand(0,width),
        y: rand(0,height),
        vx: rand(-cfg.speed,cfg.speed),
        vy: rand(-cfg.speed,cfg.speed),
        c: cfg.colors[i % cfg.colors.length]
      });
    }
  }

  function step(){
    ctx.clearRect(0,0,width,height);
    // faint backdrop glow to emphasize neon lines
    ctx.fillStyle = 'rgba(2,6,12,'+cfg.bgAlpha+')';
    ctx.fillRect(0,0,width,height);

    // update nodes
    for(let i=0;i<nodes.length;i++){
      const n = nodes[i];
      n.x += n.vx; n.y += n.vy;
      if(n.x < -20) n.x = width + 20;
      if(n.x > width + 20) n.x = -20;
      if(n.y < -20) n.y = height + 20;
      if(n.y > height + 20) n.y = -20;
    }

    // draw connections
    for(let i=0;i<nodes.length;i++){
      const a = nodes[i];
      let conn = 0;
      for(let j=i+1;j<nodes.length && conn < cfg.maxConn;j++){
        const b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d = Math.sqrt(dx*dx + dy*dy);
        if(d < cfg.connectDist){
          conn++;
          const t = 1 - d / cfg.connectDist;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = mixColor(a.c, b.c, 0.5, t*0.9);
          ctx.lineWidth = cfg.lineWidth * (0.5 + 0.8 * t);
          ctx.stroke();
        }
      }
    }

    // draw nodes
    for(let i=0;i<nodes.length;i++){
      const n = nodes[i];
      ctx.beginPath();
      ctx.fillStyle = 'rgba(255,255,255,0.02)';
      ctx.arc(n.x, n.y, cfg.radius, 0, Math.PI*2);
      ctx.fill();
      // neon dot
      ctx.beginPath();
      ctx.fillStyle = n.c;
      ctx.arc(n.x, n.y, cfg.radius*0.75, 0, Math.PI*2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  function mixColor(c1, c2, mix, alphaScale){
    // c1, c2 in rgba(r,g,b,a) form — parse numbers
    const p = /rgba?\(([^)]+)\)/;
    const m1 = p.exec(c1.replace(/\s+/g,'')) || [0,'0,224,255,1'];
    const m2 = p.exec(c2.replace(/\s+/g,'')) || [0,'194,123,255,1'];
    const s1 = m1[1].split(',').map(Number);
    const s2 = m2[1].split(',').map(Number);
    const r = Math.round(s1[0]*(1-mix)+s2[0]*mix);
    const g = Math.round(s1[1]*(1-mix)+s2[1]*mix);
    const b = Math.round(s1[2]*(1-mix)+s2[2]*mix);
    const a1 = isNaN(s1[3])?1:s1[3];
    const a2 = isNaN(s2[3])?1:s2[3];
    const a = (a1*(1-mix)+a2*mix) * (alphaScale||1);
    return 'rgba('+r+','+g+','+b+','+a.toFixed(3)+')';
  }

  window.addEventListener('resize', () => { resize(); });
  document.addEventListener('visibilitychange', () => { if(document.hidden){} });

  init();
  requestAnimationFrame(step);

  // expose for debugging
  window.__cyberBg = { canvas, nodes };
})();
