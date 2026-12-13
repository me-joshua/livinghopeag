import React, { useCallback, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { H, W } from './art';

/* Scene helpers shared by every Bible story. */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays `build` on mount; `run` plays a follow-up once the visitor does something. */
export const useScene = (build) => {
  const ref = useRef(null);
  const ctx = useRef(null);
  const intro = useRef(null);
  const play = (fn) => {
    const tl = gsap.timeline();
    fn(tl);
    if (reduced()) tl.progress(1);
    return tl;
  };
  useLayoutEffect(() => {
    ctx.current = gsap.context(() => { intro.current = play(build); }, ref);
    return () => ctx.current.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const run = useCallback((fn) => {
    intro.current?.progress(1);
    ctx.current?.add(() => { play(fn); });
  }, []);
  return [ref, run];
};

export const Frame = React.forwardRef(({ label, children }, ref) => (
  <svg ref={ref} className="sl-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" role="group" aria-label={label}>
    <g className="sl-cam">{children}</g>
  </svg>
));

/** A heavy thud. */
export const shake = (tl, at, amount = 12) => tl.fromTo('.sl-cam', { y: amount }, { y: 0, duration: 0.7, ease: 'elastic.out(1.4, 0.2)' }, at);
