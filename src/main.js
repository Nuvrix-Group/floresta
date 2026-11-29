import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { createMist } from './fx/mist.js';
import { createMotes } from './fx/motes.js';

gsap.registerPlugin(ScrollTrigger, SplitText);
window.__forest = true;

const root = document.documentElement;
const MOTION = root.classList.contains('motion');
const FINE_POINTER = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const COMPACT = window.matchMedia('(max-width: 37.49em)').matches;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

ScrollTrigger.config({ ignoreMobileResize: true });

/* ---------- Smooth scroll ---------- */

let lenis = null;

function initScroll() {
  if (!MOTION) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

function scrollToTarget(target) {
  const settle = () => target.focus({ preventScroll: true });
  if (lenis) {
    lenis.scrollTo(target, {
      duration: 2.4,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      onComplete: settle,
    });
  } else {
    target.scrollIntoView();
    settle();
  }
}

function initAnchors() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    scrollToTarget(target);
    history.replaceState(null, '', id === 'inicio' ? location.pathname : `#${id}`);
  });
}

/* ---------- Navigation state ---------- */

function initNav() {
  const nav = $('.nav');

  $$('.nav__list a').forEach((link) => {
    const section = $(link.getAttribute('href'));
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: ({ isActive }) =>
        isActive ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'),
    });
  });

  // Past the first scene the nav steps aside on the way down, back on the way up.
  ScrollTrigger.create({
    start: () => window.innerHeight * 0.9,
    end: 'max',
    onUpdate: ({ direction }) => nav.classList.toggle('nav--away', direction === 1),
    onLeaveBack: () => nav.classList.remove('nav--away'),
  });

  // Over the bright mist at the close, the nav switches to ink.
  const close = $('.close');
  ScrollTrigger.create({
    trigger: close,
    start: 'top 3.5rem',
    end: () => `top+=${Math.round(close.offsetHeight * 0.5)} 3.5rem`,
    invalidateOnRefresh: true,
    toggleClass: { targets: nav, className: 'nav--ink' },
  });
}

/* ---------- 1 · Edge ---------- */

function heroIntro(mist) {
  if (!MOTION) return;

  const letters = $$('.wordmark__l > span');
  const lineParts = $$('.hero__line > span');
  const cueParts = $$('.hero__cue > span');
  const mistCanvas = $('[data-mist="hero"]');

  // Hand the initial offsets from CSS over to GSAP in one synchronous step.
  gsap.set(letters, { y: 0, yPercent: 105 });

  const final = () => {
    gsap.set('.hero__veil', { opacity: 0 });
    gsap.set(letters, { yPercent: 0 });
    gsap.set([...lineParts, ...cueParts, '.nav', mistCanvas], { opacity: 1 });
  };

  // Arriving mid-page (reload, deep link): skip straight to the settled scene.
  if (window.scrollY > window.innerHeight * 0.5) {
    final();
    return;
  }

  const img = $('.hero__media img');
  const timeout = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const imageReady = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

  Promise.race([Promise.all([imageReady, fontsReady]), timeout(2600)]).then(() => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

    // Eyes adjusting to the dark: the forest surfaces slowly from black.
    tl.to('.hero__veil', { opacity: 0, duration: 2.8, ease: 'power2.inOut' }, 0)
      .fromTo('.hero__media', { scale: 1.14 }, { scale: 1, duration: 3.6, ease: 'power3.out' }, 0)
      .fromTo(mistCanvas, { opacity: 0 }, { opacity: 1, duration: 3.2, ease: 'power1.inOut' }, 0.4)
      .to(letters, { yPercent: 0, duration: 1.9, stagger: 0.085 }, 0.3)
      .fromTo(lineParts, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.4, stagger: 0.12 }, 0.9)
      .fromTo('.nav', { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: 1.4 }, 1.25)
      .fromTo(cueParts, { opacity: 0 }, { opacity: 1, duration: 1.2, stagger: 0.1 }, 1.6);

    if (mist) {
      tl.fromTo(mist, { density: 0.8 }, { density: 0.5, duration: 4, ease: 'power2.out' }, 0);
    }
  });
}

// The ground mist lies over the wordmark's feet and thins out by half the
// letters' height. Measured from the baseline so it holds at every size.
function heroMistHorizon() {
  const frame = $('.hero__frame');
  const copy = $('.hero__copy');
  const letter = $('.wordmark__l > span');
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  letter.appendChild(probe);
  // offsetTop ignores transforms, so the intro and walk-in don't skew this.
  const baseline = copy.offsetHeight - probe.offsetTop;
  probe.remove();
  const capHeight = parseFloat(getComputedStyle($('.wordmark')).fontSize) * 0.77;
  return gsap.utils.clamp(0.05, 0.32, (baseline + capHeight * 0.45) / frame.clientHeight);
}

// Where the hero mist thins out: its resting line plus how far it has risen
// with the walk-in.
const heroFog = { ground: 0.18, walk: 0 };
const applyHeroFog = (mist) => mist && (mist.horizon = heroFog.ground + heroFog.walk * 0.4);

function heroMistFit(mist) {
  if (!mist) return;
  const fit = () => {
    heroFog.ground = heroMistHorizon();
    applyHeroFog(mist);
  };
  fit();
  ScrollTrigger.addEventListener('refreshInit', fit);
  if (document.fonts) document.fonts.ready.then(fit);
}

function heroWalkIn(mist) {
  if (!MOTION) return;

  const letters = $$('.wordmark__l');
  const centre = (letters.length - 1) / 2;

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      invalidateOnRefresh: true,
      // Stepping in, the mist thickens and rises around you.
      onUpdate: ({ progress }) => {
        if (!mist) return;
        heroFog.walk = progress;
        mist.density = 0.5 + progress * 0.45;
        applyHeroFog(mist);
      },
    },
  });

  // The letters part like trunks as you step between them.
  letters.forEach((letter, i) => {
    tl.to(letter, { x: () => (i - centre) * window.innerWidth * 0.19, duration: 1, ease: 'power1.in' }, 0);
  });

  tl.to('.wordmark', { scale: 1.4, yPercent: -10, transformOrigin: '50% 100%', duration: 1, ease: 'power1.in' }, 0)
    .to('.hero__media img', { scale: 1.32, transformOrigin: '62% 40%', duration: 1 }, 0)
    .to('.hero__line', { opacity: 0, y: -32, duration: 0.28 }, 0)
    .to('.hero__cue', { opacity: 0, duration: 0.2 }, 0)
    .to('.wordmark', { opacity: 0, duration: 0.34 }, 0.6)
    .to('.hero__dim', { opacity: 0.92, duration: 0.42 }, 0.58);
}

function heroPointer() {
  if (!MOTION || !FINE_POINTER) return;

  const media = $('.hero__media');
  const mark = $('.wordmark');
  const hero = $('.hero');
  const mediaX = gsap.quickTo(media, 'x', { duration: 1.8, ease: 'power3.out' });
  const mediaY = gsap.quickTo(media, 'y', { duration: 1.8, ease: 'power3.out' });
  const markX = gsap.quickTo(mark, 'x', { duration: 2.2, ease: 'power3.out' });

  let active = true;
  ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom top',
    onToggle: ({ isActive }) => (active = isActive),
  });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (!active) return;
      const nx = event.clientX / window.innerWidth - 0.5;
      const ny = event.clientY / window.innerHeight - 0.5;
      mediaX(nx * -26);
      mediaY(ny * -16);
      markX(nx * 10);
    },
    { passive: true },
  );
}

/* ---------- Shared: masked line reveal for headings ---------- */

function revealLines(heading, trigger, start = 'top 80%') {
  SplitText.create(heading, {
    type: 'lines',
    mask: 'lines',
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 112,
        duration: 1.5,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger, start, once: true },
      }),
  });
}

/* ---------- 2 · Threshold ---------- */

function threshold() {
  if (!MOTION) return;

  const heading = $('.threshold .display');
  revealLines(heading, heading, 'top 84%');
  gsap.from('.threshold .lede', {
    opacity: 0,
    y: 22,
    duration: 1.6,
    delay: 0.3,
    ease: 'expo.out',
    scrollTrigger: { trigger: heading, start: 'top 84%', once: true },
  });

  $$('.plate').forEach((plate, i) => {
    const clip = $('.plate__clip', plate);
    const img = $('img', plate);

    gsap
      .timeline({ scrollTrigger: { trigger: plate, start: 'top 88%', once: true } })
      .fromTo(clip, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.9, ease: 'expo.inOut' })
      .fromTo(img, { scale: 1.32 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0.15);

    // Two planes of depth: the near plate travels faster than the far one.
    // Symmetric ranges keep each plate at its layout position mid-scroll.
    const travel = i === 0 ? 4 : 14;
    gsap.fromTo(
      plate,
      { yPercent: travel },
      {
        yPercent: -travel,
        ease: 'none',
        scrollTrigger: { trigger: '.threshold', start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

/* ---------- 3 · Light ---------- */

// Where the sunlit gap between two dark trunks sits in each crop of the Light
// photograph, as a fraction of the image's width (see optimize-images.mjs).
const LIGHT_GAP = {
  wide: { x: 0.81, ratio: 4 / 3 },
  tall: { x: 0.644, ratio: 0.6 },
};
const TALL_CROP = window.matchMedia('(max-aspect-ratio: 2/3)');

function light() {
  if (!MOTION) return;

  const frame = $('.light__frame');
  const img = $('.light__aperture img');
  const sides = $$('.light__side');

  // The gap's position across the frame, from how object-fit: cover lays the
  // current crop out. Recomputed on every refresh (resize, rotation).
  const seam = () => {
    const gap = TALL_CROP.matches ? LIGHT_GAP.tall : LIGHT_GAP.wide;
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    const drawn = Math.max(w, h * gap.ratio);
    const position = parseFloat(getComputedStyle(img).objectPosition) / 100;
    const x = ((w - drawn) * position + drawn * gap.x) / w;
    const half = w < 600 ? 0.036 : 0.02;
    return { x, left: x - half, right: x + half };
  };

  revealLines($('.light .display'), '.light', 'top 55%');

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.light', start: 'top top', end: 'bottom bottom', scrub: 0.8, invalidateOnRefresh: true },
    })
    // Light through one gap between trunks; the dark stand either side draws
    // back until the whole of it is lit. The photograph settles toward the gap,
    // so the gap holds its place on screen.
    .fromTo(sides[0], { xPercent: () => (seam().left - 1) * 100 }, { xPercent: -100, duration: 1, ease: 'power2.inOut' }, 0.1)
    .fromTo(sides[1], { xPercent: () => seam().right * 100 }, { xPercent: 100, duration: 1, ease: 'power2.inOut' }, 0.1)
    .fromTo(
      img,
      { scale: 1.45, transformOrigin: () => `${(seam().x * 100).toFixed(2)}% 45%` },
      { scale: 1, transformOrigin: () => `${(seam().x * 100).toFixed(2)}% 45%`, duration: 1.15, ease: 'power1.out' },
      0,
    )
    .fromTo('.light__note', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.22 }, 0.82)
    .to({}, { duration: 0.3 });
}

/* ---------- 4 · Depth ---------- */

function depth() {
  if (!MOTION) return;

  const layers = $$('.stratum');
  const media = layers.map((layer) => $('.stratum__media', layer));
  const copy = layers.map((layer) => $('.stratum__copy', layer));
  const gauge = $('.gauge');
  const gaugeList = $('.gauge__list');
  const gaugeItems = $$('li', gaugeList);

  const measureGauge = () => gauge.style.setProperty('--gauge-h', `${gaugeList.offsetHeight}px`);
  measureGauge();
  ScrollTrigger.addEventListener('refreshInit', measureGauge);

  gsap.set(media.slice(1), { scale: 1.26 });
  gsap.set(copy.slice(1), { opacity: 0, y: 40 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: '.depth',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      onUpdate: (self) => {
        gauge.style.setProperty('--depth', self.progress.toFixed(4));
        const t = self.progress * tl.duration();
        const index = t < 1.05 ? 0 : t < 2.55 ? 1 : 2;
        gaugeItems.forEach((item, i) => item.classList.toggle('is-active', i === index));
      },
    },
  });

  // Passing down through each layer: the near one swells and dissolves,
  // the next settles into focus behind it.
  const descend = (from, to, at) => {
    tl.to(copy[from], { opacity: 0, y: -40, duration: 0.25, ease: 'power1.in' }, at)
      .to(media[from], { scale: 1.75, duration: 1, ease: 'power1.in' }, at)
      .to(layers[from], { opacity: 0, duration: 0.55, ease: 'power1.in' }, at + 0.45)
      .to(media[to], { scale: 1, duration: 1.1, ease: 'power2.out' }, at + 0.3)
      .to(copy[to], { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, at + 0.85);
  };

  tl.to({}, { duration: 0.35 }, 0);
  descend(0, 1, 0.35);
  descend(1, 2, 1.85);
  tl.to({}, { duration: 0.45 }, 3.0);
}

/* ---------- 5 · Mist ---------- */

function closing() {
  if (!MOTION) return;

  gsap.fromTo(
    '.close__media img',
    { scale: 1.14, yPercent: -3 },
    {
      scale: 1,
      yPercent: 0,
      ease: 'none',
      scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'bottom bottom', scrub: true },
    },
  );

  const heading = $('.close .display');
  revealLines(heading, '.close', 'top 45%');
  gsap.from(['.close__note', '.close__back'], {
    opacity: 0,
    y: 18,
    duration: 1.6,
    delay: 0.35,
    stagger: 0.14,
    ease: 'expo.out',
    scrollTrigger: { trigger: '.close', start: 'top 45%', once: true },
  });
}

/* ---------- Atmosphere ---------- */

function atmosphere() {
  // A low bank along the ground; its horizon is fitted to the wordmark.
  const heroMist = createMist($('[data-mist="hero"]'), {
    density: 0.5,
    horizon: 0.18,
    floor: 0.75,
    color: [0.7, 0.75, 0.71],
    wind: [0.05, 0.004],
    animate: MOTION,
  });

  // At the close, mist drifts across the dark firs on the slopes. It sits
  // under the words, and over the pale sky it only brightens their ground.
  const closeMist = createMist($('[data-mist="close"]'), {
    density: 0.8,
    horizon: 1,
    floor: 0.5,
    color: [0.88, 0.9, 0.87],
    wind: [-0.04, 0.003],
    animate: MOTION,
  });

  if (MOTION) {
    createMotes($('[data-motes="hero"]'), {
      count: COMPACT ? 18 : 40,
      region: { x: [0.42, 0.98], y: [0.0, 0.72] },
    });
    // Dust in the shafts takes the sun's colour.
    createMotes($('[data-motes="light"]'), {
      count: COMPACT ? 14 : 30,
      region: { x: [0.12, 0.92], y: [0.05, 0.85] },
      tint: '216, 196, 138', // --sun
    });
  }

  return { heroMist, closeMist };
}

/* ---------- Warm decode ---------- */

// Decode each scene's photographs a viewport before it arrives, so the first
// frame of a full-bleed reveal is not spent decoding a large image.
function warmScenes() {
  $$('.threshold, .light, .depth, .close').forEach((scene) => {
    ScrollTrigger.create({
      trigger: scene,
      start: 'top bottom+=100%',
      once: true,
      onEnter: () =>
        $$('img', scene).forEach((img) => {
          img.loading = 'eager';
          if (img.decode) img.decode().catch(() => {});
        }),
    });
  });
}

/* ---------- Boot ---------- */

initScroll();
initAnchors();
warmScenes();
const { heroMist } = atmosphere();
heroMistFit(heroMist);
initNav();
heroIntro(heroMist);
heroWalkIn(heroMist);
heroPointer();
threshold();
light();
depth();
closing();

if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('load', () => ScrollTrigger.refresh());
