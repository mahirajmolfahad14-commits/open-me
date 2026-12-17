(() => {
  const stage = document.getElementById('stage');
  const flowerWrap = document.getElementById('flowerWrap');
  const flower = document.getElementById('flower');
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d', { alpha: true });
  const begin = document.getElementById('begin');
  const replay = document.getElementById('replay');
  const message = document.getElementById('loveMessage');
  const hint = document.getElementById('hint');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width = 1, height = 1, particles = [], frameId = 0, startedAt = 0, running = false;
  const palette = ['#f5dfb7', '#f0d09a', '#dca96d', '#bd8954', '#f7c98b'];

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 1.35) * 0.72;
    width = Math.max(1, Math.floor(rect.width * scale));
    height = Math.max(1, Math.floor(rect.height * scale));
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    if (flower.complete && flower.naturalWidth) buildParticles();
  }

  function getFlowerPixels() {
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const c = offscreen.getContext('2d', { willReadFrequently: true });
    const stageRect = stage.getBoundingClientRect();
    const imageRect = flower.getBoundingClientRect();
    const x = (imageRect.left - stageRect.left) * (width / stageRect.width);
    const y = (imageRect.top - stageRect.top) * (height / stageRect.height);
    const w = imageRect.width * (width / stageRect.width);
    const h = imageRect.height * (height / stageRect.height);
    c.drawImage(flower, x, y, w, h);
    const data = c.getImageData(0, 0, width, height).data;
    const pts = [];
    const step = Math.max(4, Math.round(Math.min(width, height) / 125));
    for (let py = 0; py < height; py += step) {
      for (let px = 0; px < width; px += step) {
        const i = (py * width + px) * 4;
        if (data[i + 3] > 95) {
          pts.push({ x: px, y: py, color: `rgba(${data[i]},${data[i+1]},${data[i+2]},${Math.min(1,data[i+3]/255)})` });
        }
      }
    }
    return pts;
  }

  function sampleTarget(draw, step) {
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const c = offscreen.getContext('2d');
    draw(c);
    const data = c.getImageData(0, 0, width, height).data;
    const pts = [];
    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        if (data[(y * width + x) * 4 + 3] > 80) pts.push({ x, y });
      }
    }
    return pts;
  }

  function buildParticles() {
    const source = getFlowerPixels();
    const text = sampleTarget(c => {
      c.fillStyle = '#fff';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const size = Math.min(width * 0.105, height * 0.19);
      c.font = `italic ${size}px Georgia, serif`;
      c.fillText('I love you,', width / 2, height * 0.405);
      c.font = `italic ${size * 1.12}px Georgia, serif`;
      c.fillText('darling.', width / 2, height * 0.535);
    }, 3);
    const heart = sampleTarget(c => {
      const cx = width / 2, cy = height * 0.68, s = Math.min(width, height) * 0.035;
      c.fillStyle = '#fff'; c.beginPath();
      c.moveTo(cx, cy + s * 0.9);
      c.bezierCurveTo(cx - s * 1.8, cy - s * 0.25, cx - s * 0.85, cy - s * 1.55, cx, cy - s * 0.72);
      c.bezierCurveTo(cx + s * 0.85, cy - s * 1.55, cx + s * 1.8, cy - s * 0.25, cx, cy + s * 0.9);
      c.fill();
    }, 3);
    const targets = text.concat(heart);
    if (!source.length || !targets.length) { particles = []; return; }
    const count = Math.min(1900, Math.max(source.length, targets.length));
    particles = Array.from({ length: count }, (_, i) => {
      const from = source[Math.floor(i * source.length / count) % source.length];
      const to = targets[Math.floor(i * targets.length / count) % targets.length];
      return { x: from.x, y: from.y, tx: to.x, ty: to.y, color: from.color || palette[i % palette.length], delay: Math.random() * 650, size: 1.7 + Math.random() * 1.1 };
    });
  }

  function draw(elapsed) {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      const progress = Math.max(0, Math.min(1, (elapsed - p.delay) / 4700));
      const eased = progress * progress * (3 - 2 * progress);
      const drift = (1 - eased) * Math.sin(elapsed * 0.0014 + p.x * 0.035) * 2.2;
      ctx.globalAlpha = 0.94;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x + (p.tx - p.x) * eased + drift, p.y + (p.ty - p.y) * eased, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function animate(now) {
    if (!running) return;
    const elapsed = now - startedAt;
    draw(elapsed);
    if (elapsed >= 5550) {
      running = false;
      ctx.clearRect(0, 0, width, height);
      flowerWrap.classList.add('dissolving');
      message.classList.add('visible');
      message.setAttribute('aria-hidden', 'false');
      replay.hidden = false;
      begin.hidden = true;
      hint.textContent = 'and every little piece says it';
      return;
    }
    frameId = requestAnimationFrame(animate);
  }

  function launch() {
    cancelAnimationFrame(frameId);
    running = false;
    message.classList.remove('visible');
    message.setAttribute('aria-hidden', 'true');
    flowerWrap.classList.remove('dissolving');
    replay.hidden = true;
    begin.hidden = false;
    hint.textContent = 'watch the little things become words';
    if (reducedMotion) {
      flowerWrap.classList.add('dissolving');
      message.classList.add('visible');
      message.setAttribute('aria-hidden', 'false');
      replay.hidden = false;
      begin.hidden = true;
      return;
    }
    buildParticles();
    running = true;
    startedAt = performance.now();
    frameId = requestAnimationFrame(animate);
  }

  begin.addEventListener('click', launch);
  replay.addEventListener('click', launch);
  flower.addEventListener('load', resizeCanvas, { once: true });
  window.addEventListener('resize', () => { resizeCanvas(); if (running) { startedAt = performance.now(); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) { running = false; cancelAnimationFrame(frameId); }
  });
  resizeCanvas();
})();
