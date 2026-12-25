// Two aligned exposures: remove the top layer with a soft wet brush, or rinse the entire car.
(async () => {
  const surface = document.getElementById('surface');
  const snow = document.getElementById('snow');
  const clean = document.getElementById('clean');
  const button = document.getElementById('rinse');
  const label = button.querySelector('span');
  const ctx = surface.getContext('2d');
  const { width, height } = surface;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) return;
  try { await Promise.all([clean.decode(), snow.decode()]) } catch { return }
  const brush = document.createElement('canvas');
  brush.width = brush.height = 256;
  const tip = brush.getContext('2d');
  const gradient = tip.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(.68, '#fff');
  gradient.addColorStop(1, '#fff0');
  tip.fillStyle = gradient;
  tip.fillRect(0, 0, 256, 256);

  const stage = surface.parentElement;
  // Points along the sill and air intakes of the original 1816 × 866 photograph.
  const drips = [[728,788],[829,786],[1009,799],[1115,798],[1217,804],[1347,791],
    [961,667],[1160,620],[1232,628],[641,623],[749,648],[1050,651],[1450,628]];
  drips.forEach(([x,y], i) => {
    const bead = document.createElement('i');
    bead.className = 'drip';
    bead.style.left = (x / width * 100) + '%';
    bead.style.top = (y / height * 100) + '%';
    bead.style.animationDelay = (-i * 1.17) + 's';
    bead.style.animationDuration = (2.2 + (i % 4) * .43) + 's';
    stage.append(bead);
  });
  let washed = false, last = null;
  const dab = (x, y, size) => ctx.drawImage(brush, x - size, y - size, size * 2, size * 2);
  function paint(event) {
    if (washed || button.disabled || !surface.hasPointerCapture(event.pointerId)) return;
    stage.classList.remove('dripping');
    const rect = surface.getBoundingClientRect();
    const x = (event.clientX - rect.left) * width / rect.width;
    const y = (event.clientY - rect.top) * height / rect.height;
    const radius = Math.max(100, 44 * width / rect.width);
    const steps = last ? Math.ceil(Math.hypot(x - last.x, y - last.y) / 25) : 0;
    for (let i = 1; i < steps; i++) {
      dab(last.x + (x - last.x) * i / steps, last.y + (y - last.y) * i / steps, radius);
    }
    dab(x, y, radius);
    last = { x, y };
  }
  surface.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    surface.setPointerCapture(event.pointerId);
    last = null;
    paint(event);
  };
  surface.onpointermove = paint;

  function finish() {
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, width, height);
    if (!washed) ctx.drawImage(snow, 0, 0, width, height);
    ctx.globalCompositeOperation = 'destination-out';
    label.dataset.t = washed ? 'restore' : 'rinse';
    label.textContent = button.dataset[label.dataset.t];
    button.disabled = false;
    surface.classList.toggle('washed', washed);
    stage.classList.toggle('dripping', !washed);
  }

  // Run a falling, uneven water front. Each column has its own speed and a soft edge.
  button.onclick = () => {
    stage.classList.remove('dripping');
    washed = !washed;
    button.disabled = true;
    if (reduced.matches) return finish();
    const start = performance.now();
    const edge = Array.from({ length: Math.ceil(width / 12) }, (_, i) =>
      65 * Math.sin(i * .16) + 26 * Math.sin(i * .61) + Math.random() * 48);
    const frame = now => {
      const progress = Math.min(1, (now - start) / 1450);
      if (progress === 1) return finish();
      const front = progress * (height + 720) - 420;
      if (!washed) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(snow, 0, 0, width, height);
        ctx.globalCompositeOperation = 'destination-out';
      }
      for (let i = 0; i < edge.length; i++) {
        const x = i * 12;
        const y = front + edge[i] + x * .09;
        if (washed) ctx.clearRect(x, 0, 12, Math.max(0, y));
        else ctx.clearRect(x, Math.max(0, y), 12, height);
        if (y > -60 && y < height + 60) {
          dab(x, y, 42);
          dab(x, y + 58 * Math.sin(i), 14);
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  finish();
  snow.hidden = true;
  button.hidden = false;
})();
