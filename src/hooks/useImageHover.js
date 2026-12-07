import { useEffect } from 'react';

const QUERY = '(min-width: 801px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

/**
 * Attaches the reference image-hover effect (src/three/image-hover.js) to
 * `ref.current`. The WebGL module is only downloaded on the first hover, and
 * only on desktop with a mouse — touch devices never get a hover state.
 */
export function useImageHover(ref, { zoom = 1, imgSelector, deps = [] } = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const mq = window.matchMedia(QUERY);
    let unmount;
    let loading = false;
    let disposed = false;

    const mount = async () => {
      if (!mq.matches || unmount || loading) return;
      loading = true;
      try {
        const { mountImageHover } = await import('../three/image-hover.js');
        if (!disposed && mq.matches) unmount = mountImageHover(el, { zoom, imgSelector });
      } catch {
        /* WebGL unavailable → plain image */
      } finally {
        loading = false;
      }
    };
    const onChange = () => {
      if (!mq.matches) {
        unmount?.();
        unmount = undefined;
      }
    };
    el.addEventListener('pointerenter', mount);
    mq.addEventListener('change', onChange);
    return () => {
      disposed = true;
      el.removeEventListener('pointerenter', mount);
      mq.removeEventListener('change', onChange);
      unmount?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * "View" cursor badge that follows the pointer over a linked image
 * (reference: mountProjectCursor + .image-action). Damped at 24/s and kept
 * inside the image bounds.
 */
export function useProjectCursor(ref, enabled = true) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return undefined;
    const badge = el.querySelector('.image-action');
    if (!badge) return undefined;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let last = 0;
    let raf = 0;
    let inside = false;

    const write = () => {
      el.style.setProperty('--pointer-x', `${x}px`);
      el.style.setProperty('--pointer-y', `${y}px`);
    };
    const step = (now) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = 1 - Math.exp(-24 * dt);
      x += (tx - x) * k;
      y += (ty - y) * k;
      if (Math.abs(tx - x) + Math.abs(ty - y) < 0.1) {
        x = tx;
        y = ty;
      } else raf = requestAnimationFrame(step);
      write();
    };
    const onMove = (e) => {
      if (e.pointerType !== 'mouse' || !fine.matches) return;
      const r = el.getBoundingClientRect();
      const hw = badge.offsetWidth / 2 + 8;
      const hh = badge.offsetHeight / 2 + 8;
      tx = Math.max(hw, Math.min(r.width - hw, e.clientX - r.left));
      ty = Math.max(hh, Math.min(r.height - hh, e.clientY - r.top));
      if (!inside || reduced.matches) {
        x = tx;
        y = ty;
        write();
      }
      inside = true;
      el.dataset.pointerActive = 'true';
      if (!raf && !reduced.matches) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };
    const onLeave = () => {
      inside = false;
      delete el.dataset.pointerActive;
      cancelAnimationFrame(raf);
      raf = 0;
    };
    el.addEventListener('pointerenter', onMove);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointercancel', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      onLeave();
      el.removeEventListener('pointerenter', onMove);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointercancel', onLeave);
      window.removeEventListener('blur', onLeave);
      el.style.removeProperty('--pointer-x');
      el.style.removeProperty('--pointer-y');
    };
  }, [enabled]);
}
