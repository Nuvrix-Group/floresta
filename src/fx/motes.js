// Dust and pollen hanging in the light: a few dozen soft points drifting
// upward through the bright part of a photograph. Canvas 2D, additive,
// paused whenever the canvas is off screen.

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ count?: number, region?: { x: number[], y: number[] }, tint?: string }} options
 */
export function createMotes(canvas, options = {}) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const settings = {
    count: 42,
    region: { x: [0.35, 0.95], y: [0.0, 0.75] },
    tint: '244, 232, 196',
    ...options,
  };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0;
  let h = 0;
  let raf = 0;
  let last = 0;
  let onScreen = false;
  let opacity = 1;

  const rand = (a, b) => a + Math.random() * (b - a);

  function spawn(p = {}, anywhere = true) {
    const { x, y } = settings.region;
    p.x = rand(x[0], x[1]) * w;
    p.y = anywhere ? rand(y[0], y[1]) * h : y[1] * h + rand(0, 40) * dpr;
    p.r = rand(0.5, 1.9) * dpr;
    p.vy = -rand(4, 14) * dpr; // px per second, upward
    p.vx = rand(-3, 5) * dpr;
    p.sway = rand(6, 18) * dpr;
    p.phase = rand(0, Math.PI * 2);
    p.speed = rand(0.25, 0.7);
    p.alpha = rand(0.18, 0.62);
    p.life = 0;
    return p;
  }

  let motes = [];

  function resize() {
    w = canvas.width = Math.round(canvas.clientWidth * dpr);
    h = canvas.height = Math.round(canvas.clientHeight * dpr);
    motes = Array.from({ length: settings.count }, () => spawn({}));
  }

  function draw(dt) {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    const top = settings.region.y[0] * h - 20 * dpr;
    for (const p of motes) {
      p.life += dt;
      p.phase += dt * p.speed;
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      if (p.y < top) spawn(p, false);

      const fadeIn = Math.min(p.life / 2, 1);
      const twinkle = 0.65 + 0.35 * Math.sin(p.phase * 2.3);
      const a = p.alpha * fadeIn * twinkle * opacity;
      const x = p.x + Math.sin(p.phase) * p.sway;
      const r = p.r * 3.2;

      const g = ctx.createRadialGradient(x, p.y, 0, x, p.y, r);
      g.addColorStop(0, `rgba(${settings.tint}, ${a})`);
      g.addColorStop(0.35, `rgba(${settings.tint}, ${a * 0.45})`);
      g.addColorStop(1, `rgba(${settings.tint}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    draw(dt);
    raf = requestAnimationFrame(frame);
  }

  function sync() {
    if (onScreen && !document.hidden) {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);

  resize();

  return {
    set opacity(value) {
      opacity = value;
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
