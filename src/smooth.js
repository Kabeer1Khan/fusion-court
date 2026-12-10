import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis = null;

export function initSmoothScroll() {
  if (lenis || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  // lerp: chhota number = lamba, narm glide.  wheelMultiplier: bada number = chhote scroll se zyada door jayega.
  lenis = new Lenis({
    autoRaf: true,
    anchors: true,
    lerp: 0.07,
    wheelMultiplier: 1.25,
  });
}
export const lockScroll = () => lenis?.stop();
export const unlockScroll = () => lenis?.start();
export function jumpTo(el) {
  // instant jump (used when a column opens)
  const y = Math.round(el.getBoundingClientRect().top + window.scrollY);
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}
