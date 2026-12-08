// Mutable, render-loop friendly state shared between the DOM and the WebGL scene.
// Updated by listeners (no React re-renders), read inside useFrame.
export const sceneState = {
  route: 'home',
  heroProgress: 0, // 0 → 1 across the first viewport on the home page
  mouse: { x: 0, y: 0 },
  motion: 1, // 0.25 when the visitor prefers reduced motion
};

let bound = false;
export const bindSceneListeners = () => {
  if (bound || typeof window === 'undefined') return;
  bound = true;
  const onMove = (e) => {
    sceneState.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    sceneState.mouse.y = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onScroll = () => {
    sceneState.heroProgress = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)));
  };
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotion = () => { sceneState.motion = mq.matches ? 0.25 : 1; };
  onMotion();
  mq.addEventListener?.('change', onMotion);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
};
