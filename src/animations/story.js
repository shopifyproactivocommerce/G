import { gsap, ScrollTrigger } from '../lib/gsap.js';

/**
 * Desktop hero → scroll story, modelled on the reference (aerukart.com).
 *
 * One sticky stage holds the hero, the 3D G and every chapter. A single
 * scroll progress (ScrollTrigger, then damped) drives everything:
 *
 *  1. Hero copy moves up 100px, scales to 0.9, blurs 6px and fades.
 *     Social rail + client logos drift down 16px and fade.
 *  2. The hero's blue gradient fades out → darker story background.
 *  3. The G grows from the centre of the hero (scale 0.04 → 1, opacity 0 → 1)
 *     to its first slot, rotating continuously.
 *  4. Chapters enter from 64px below (scale .94 → 1, blur 6 → 0) and leave
 *     80px upward; the G travels between chapter slots (left / right / centre).
 *
 * Phase timings are the reference's, expressed in viewport heights of scroll so
 * they stay correct for any number of chapters.
 */

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
/** smoothstep — the reference's `storyPhase`. */
export const phase = (v, a, b) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
/** Frame-rate independent damping — the reference's `dampChrome`. */
const dampTo = (current, target, dt, lambda = 8) => {
  const next = current + (target - current) * (1 - Math.exp(-lambda * clamp(dt, 0, 0.064)));
  return Math.abs(next - target) < 5e-5 ? target : next;
};
const lerp = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;
const SPIN_SPEED = TAU / 24; // one full turn every 24 s (reference)

/** Scroll timeline in viewport heights (vh of scroll). */
export const STORY = {
  heroOut: [0.09, 0.51],
  heroBg: [0.29, 1.03],
  grow: [0, 0.81],
  light: [0.22, 0.88],
  lightOut: 0.33,
  first: 0.51, // first chapter starts entering
  step: 0.86, // distance between chapters
  enter: 0.33,
  leaveStart: 0.66,
  leaveEnd: 0.95,
  arrive: 0.33, // G reaches a chapter's slot
  depart: 0.74, // G leaves it
  tail: 0.59, // after the last chapter starts
};

/** Total scroll distance (in viewport heights) for `count` chapters. */
export const storyDistance = (count) => STORY.first + (count - 1) * STORY.step + STORY.tail;

/** Chapter transition — the reference's `chapterTransition`. */
const chapterStyle = (enter, leave) => ({
  opacity: enter * (1 - leave),
  y: (1 - enter) * 64 - 80 * leave,
  scale: 0.94 + 0.06 * enter - 0.04 * leave,
  blur: (1 - enter + leave) * 6,
});

export function createStoryController({ section, stage, heroCopy, heroBelow, heroBg, heroFx, onHeroFx, texts, slots, object, glow, orbit, onPose }) {
  const count = slots.length;
  const distance = storyDistance(count);
  const p = (vh) => vh / distance; // vh of scroll → progress

  const windows = texts.map((_, k) => {
    const s = STORY.first + k * STORY.step;
    return [p(s), p(s + STORY.enter), p(s + STORY.leaveStart), p(s + STORY.leaveEnd)];
  });
  const keys = [{ at: 0, k: 0 }];
  for (let k = 0; k < count; k++) {
    const s = STORY.first + k * STORY.step;
    keys.push({ at: p(s + STORY.arrive), k });
    if (k < count - 1) keys.push({ at: p(s + STORY.depart), k });
  }
  keys.push({ at: 1, k: count - 1 });

  const heroOut = [p(STORY.heroOut[0]), p(STORY.heroOut[1])];
  const heroBgPhase = [p(STORY.heroBg[0]), p(STORY.heroBg[1])];
  const grow = [p(STORY.grow[0]), p(STORY.grow[1])];
  const light = [p(STORY.light[0]), p(STORY.light[1])];
  const lightOut = 1 - p(STORY.lightOut);

  let anchors = [];
  let objectSize = 1;
  let stageW = 1;
  let stageH = 1;

  let target = 0;
  let progress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let pointerTX = 0;
  let pointerTY = 0;
  let orbitYaw = 0;
  let orbitPitch = 0;
  let orbitTYaw = 0;
  let orbitTPitch = 0;
  let spin = 0;
  let dragging = false;
  let last = 0;
  let active = false;
  let lastKey = '';

  const measure = () => {
    const stageRect = stage.getBoundingClientRect();
    stageW = stage.clientWidth;
    stageH = stage.clientHeight;
    anchors = slots.map((slot) => {
      const r = slot.getBoundingClientRect();
      return { x: r.left - stageRect.left + r.width / 2, y: r.top - stageRect.top + r.height / 2, size: r.width };
    });
    objectSize = object.offsetWidth || 1;
  };

  const poseAt = (v) => {
    let i = 0;
    while (i < keys.length - 2 && v > keys[i + 1].at) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const f = phase(v, a.at, b.at);
    const A = anchors[a.k];
    const B = anchors[b.k];
    return { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), size: lerp(A.size, B.size, f) };
  };

  const update = (now) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;

    progress = dampTo(progress, target, dt);
    pointerX = dampTo(pointerX, pointerTX, dt);
    pointerY = dampTo(pointerY, pointerTY, dt);
    orbitYaw = dampTo(orbitYaw, orbitTYaw, dt, dragging ? 20 : 6);
    orbitPitch = dampTo(orbitPitch, orbitTPitch, dt, dragging ? 20 : 6);
    if (progress > 1e-4) spin = (spin + clamp(dt, 0, 0.1) * SPIN_SPEED) % TAU;

    if (!anchors.length) return;
    const v = phase(progress, grow[0], grow[1]);

    // 3D rotation: base pose + continuous spin + one turn linked to scroll + pointer + drag.
    const yaw = 0.28 + spin + progress * TAU + pointerX * 0.38 + orbitYaw;
    const pitch = -0.1 + pointerY * 0.24 + orbitPitch;
    onPose(pitch, yaw, v);

    const key = `${progress.toFixed(5)}|${pointerX.toFixed(3)}|${pointerY.toFixed(3)}`;
    if (key === lastKey) return;
    lastKey = key;

    // ── G position / scale / opacity ──────────────────────
    const pose = poseAt(progress);
    const cx = stageW / 2;
    const cy = stageH / 2;
    const x = cx + (pose.x - cx) * v + pointerX * 10;
    const y = cy + (pose.y - cy) * v + pointerY * 8;
    const scale = (0.04 + 0.96 * v) * (pose.size / (objectSize * 0.46));
    object.style.transform = `translate3d(${(x - objectSize / 2).toFixed(2)}px, ${(y - objectSize / 2).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    object.style.opacity = v.toFixed(3);
    orbit.tabIndex = v > 0.99 ? 0 : -1;

    // ── hero exit ─────────────────────────────────────────
    const h = phase(progress, heroOut[0], heroOut[1]);
    heroCopy.style.opacity = (1 - h).toFixed(3);
    heroCopy.style.transform = `translate3d(0, ${(-100 * h).toFixed(2)}px, 0) scale(${(1 - 0.1 * h).toFixed(4)})`;
    heroCopy.style.filter = h > 0.001 ? `blur(${(6 * h).toFixed(2)}px)` : 'none';
    heroCopy.inert = h > 0.98;
    heroBelow.forEach((el) => {
      el.style.opacity = (1 - h).toFixed(3);
      el.style.transform = `translate3d(0, ${(16 * h).toFixed(2)}px, 0)`;
      el.inert = h > 0.98;
    });
    const heroBgOpacity = 1 - phase(progress, heroBgPhase[0], heroBgPhase[1]);
    heroBg.style.opacity = heroBgOpacity.toFixed(3);
    // Hero light tubes fade with the hero background and pause once it is gone.
    if (heroFx) heroFx.style.opacity = heroBgOpacity.toFixed(3);
    onHeroFx?.(heroBgOpacity > 0.01);

    // ── glow following the G ──────────────────────────────
    const b = phase(progress, light[0], light[1]) * (1 - phase(progress, lightOut, 1));
    glow.style.opacity = (0.72 * b).toFixed(3);
    glow.style.transform = `translate3d(${(cx + (x - cx) * 0.42).toFixed(1)}px, ${(cy + (y - cy) * 0.22 * 2).toFixed(1)}px, 0) translate(-50%, -50%)`;

    // ── chapters ──────────────────────────────────────────
    texts.forEach((el, k) => {
      const [es, ee, ls, le] = windows[k];
      const c = chapterStyle(phase(progress, es, ee), k === count - 1 ? 0 : phase(progress, ls, le));
      el.style.opacity = c.opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${c.y.toFixed(2)}px, 0) scale(${c.scale.toFixed(4)})`;
      el.style.filter = c.blur > 0.01 ? `blur(${c.blur.toFixed(2)}px)` : 'none';
      el.style.visibility = c.opacity < 0.005 ? 'hidden' : 'visible';
      el.inert = c.opacity < 0.5;
    });
  };

  const tick = () => {
    if (!active) return;
    update(performance.now());
  };
  function wake() {
    if (active) return;
    active = true;
    last = 0;
    gsap.ticker.add(tick);
  }
  const sleep = () => {
    active = false;
    gsap.ticker.remove(tick);
  };

  // Scroll progress comes from ScrollTrigger (kept in sync with Lenis in lib/scroll.js).
  const st = ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      target = self.progress;
      wake();
    },
    onRefresh: (self) => {
      measure();
      target = self.progress;
      lastKey = '';
      wake();
    },
  });

  // Only animate while the section is on screen.
  const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? wake() : sleep()));
  io.observe(section);

  // ── pointer tilt (mouse only) ─────────────────────────────
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || !fine.matches) return;
    pointerTX = clamp((e.clientX / window.innerWidth - 0.5) * 2, -1, 1);
    pointerTY = clamp((e.clientY / window.innerHeight - 0.5) * 2, -1, 1);
  };
  const resetPointer = () => {
    pointerTX = 0;
    pointerTY = 0;
  };

  // ── drag / keyboard orbit ─────────────────────────────────
  let dragX = 0;
  let dragY = 0;
  const onDown = (e) => {
    dragging = true;
    dragX = e.clientX;
    dragY = e.clientY;
    orbit.setPointerCapture?.(e.pointerId);
    orbit.classList.add('is-dragging');
  };
  const onMove = (e) => {
    if (!dragging) return;
    orbitTYaw = clamp(orbitTYaw + (e.clientX - dragX) * 0.012, -Math.PI, Math.PI);
    orbitTPitch = clamp(orbitTPitch + (e.clientY - dragY) * 0.01, -0.75, 0.75);
    dragX = e.clientX;
    dragY = e.clientY;
  };
  const onUp = (e) => {
    if (!dragging) return;
    dragging = false;
    orbit.releasePointerCapture?.(e.pointerId);
    orbit.classList.remove('is-dragging');
    orbitTYaw = 0;
    orbitTPitch = 0;
  };
  const onKey = (e) => {
    const step = 0.35;
    if (e.key === 'ArrowLeft') orbitTYaw -= step;
    else if (e.key === 'ArrowRight') orbitTYaw += step;
    else if (e.key === 'ArrowUp') orbitTPitch = clamp(orbitTPitch - step, -0.75, 0.75);
    else if (e.key === 'ArrowDown') orbitTPitch = clamp(orbitTPitch + step, -0.75, 0.75);
    else if (e.key === 'Enter' || e.key === ' ') {
      orbitTYaw = 0;
      orbitTPitch = 0;
    } else return;
    e.preventDefault();
  };

  const signal = new AbortController();
  const opts = { passive: true, signal: signal.signal };
  window.addEventListener('pointermove', onPointerMove, opts);
  document.documentElement.addEventListener('pointerleave', resetPointer, opts);
  window.addEventListener('blur', resetPointer, opts);
  orbit.addEventListener('pointerdown', onDown, { signal: signal.signal });
  orbit.addEventListener('pointermove', onMove, opts);
  orbit.addEventListener('pointerup', onUp, opts);
  orbit.addEventListener('pointercancel', onUp, opts);
  orbit.addEventListener('keydown', onKey, { signal: signal.signal });

  measure();
  target = st.progress;
  progress = target;
  update(performance.now());

  return {
    invalidate: () => {
      lastKey = '';
      wake();
    },
    destroy() {
      io.disconnect();
      st.kill();
      sleep();
      signal.abort();
      [object, glow, heroBg, heroFx, heroCopy, ...heroBelow, ...texts].filter(Boolean).forEach((el) => {
        el.removeAttribute('style');
        el.inert = false;
      });
      orbit.removeAttribute('tabindex');
    },
  };
}
