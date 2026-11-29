// Ground mist: a low-resolution fractal-noise field rendered with WebGL and
// stretched by CSS, so it stays soft and costs very little. It only animates
// while its canvas is on screen and the tab is visible.

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uDensity;
uniform float uHorizon;
uniform float uFloor;
uniform vec3 uColor;
uniform vec2 uWind;
uniform float uFlip;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  // Banks of mist are long and low: the field is stretched along the ground,
  // so its shapes run about twice as wide as they are tall.
  vec2 p = vec2(vUv.x * aspect * 0.5, vUv.y * 1.25) * 3.8;
  float t = uTime;

  // Two layers drifting at different speeds give the mist parallax of its own.
  vec2 q = vec2(fbm(p + uWind * t * 0.6), fbm(p + vec2(4.1, 1.7) - uWind * t * 0.35));
  float n = fbm(p * 1.3 + q * 1.1 + uWind * t);

  // Thick near the ground (or the sky when flipped), thinning toward uHorizon.
  float y = mix(vUv.y, 1.0 - vUv.y, uFlip);
  float band = smoothstep(uHorizon, 0.0, y);
  // One continuous bank, textured evenly by the noise across its whole length,
  // with faint wisps lifting off it. Nothing is thresholded, so no single
  // patch can stand out of the bank as a bright puff.
  float tex = clamp(0.5 + (n - 0.48) * 2.2, 0.0, 1.0);
  float bank = uFloor * pow(band, 1.6) * (0.45 + 0.75 * tex);
  float wisps = smoothstep(0.38, 0.68, n) * band * 0.18;
  float alpha = clamp((bank + wisps) * uDensity, 0.0, 0.75);

  gl_FragColor = vec4(uColor * alpha, alpha);
}`;

function compile(gl, type, src) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[mist] shader:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ density?: number, horizon?: number, floor?: number, color?: number[], wind?: number[], scale?: number, animate?: boolean }} options
 */
export function createMist(canvas, options = {}) {
  const settings = {
    density: 0.55,
    horizon: 0.42,
    floor: 0.25,
    color: [0.84, 0.88, 0.84],
    wind: [0.045, 0.006],
    flip: false,
    scale: 0.32,
    animate: true,
    ...options,
  };

  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });

  if (!gl) {
    canvas.hidden = true;
    return null;
  }

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.hidden = true;
    return null;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  // One oversized triangle covers the viewport.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = {
    res: gl.getUniformLocation(program, 'uRes'),
    time: gl.getUniformLocation(program, 'uTime'),
    density: gl.getUniformLocation(program, 'uDensity'),
    horizon: gl.getUniformLocation(program, 'uHorizon'),
    floor: gl.getUniformLocation(program, 'uFloor'),
    color: gl.getUniformLocation(program, 'uColor'),
    wind: gl.getUniformLocation(program, 'uWind'),
    flip: gl.getUniformLocation(program, 'uFlip'),
  };

  gl.uniform3fv(u.color, settings.color);
  gl.uniform2fv(u.wind, settings.wind);
  gl.uniform1f(u.flip, settings.flip ? 1 : 0);
  gl.clearColor(0, 0, 0, 0);

  let time = 20 + Math.random() * 40;
  let last = 0;
  let raf = 0;
  let onScreen = false;

  function resize() {
    const w = Math.max(1, Math.round(canvas.clientWidth * settings.scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * settings.scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function draw() {
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.density, settings.density);
    gl.uniform1f(u.horizon, settings.horizon);
    gl.uniform1f(u.floor, settings.floor);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    time += dt;
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (raf || !settings.animate) return;
    last = 0;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function sync() {
    if (onScreen && !document.hidden) start();
    else stop();
  }

  const ro = new ResizeObserver(() => {
    resize();
    if (!raf) draw();
  });
  ro.observe(canvas);

  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);

  document.addEventListener('visibilitychange', sync);

  resize();
  draw();

  return {
    set density(value) {
      settings.density = value;
      if (!raf) draw();
    },
    get density() {
      return settings.density;
    },
    set horizon(value) {
      settings.horizon = value;
      if (!raf) draw();
    },
    destroy() {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
    },
  };
}
