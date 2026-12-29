import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

/*
 * Entrance effects run as plain CSS animations (site.css, "Entrances"), which the browser plays
 * on the graphics card. JavaScript only marks an element once, when it scrolls into view.
 */
let watcher = null;
const onSeen = new WeakMap();
const watch = (el, callback) => {
  watcher ||= new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      watcher.unobserve(e.target);
      onSeen.get(e.target)?.();
    });
  }, { rootMargin: '0px 0px -5% 0px' });
  onSeen.set(el, callback);
  watcher.observe(el);
  return () => watcher.unobserve(el);
};

/** Ref for an element that gets `data-in` the first time it is on screen. */
const useEntrance = () => {
  const ref = useRef(null);
  useEffect(() => watch(ref.current, () => { if (ref.current) ref.current.dataset.in = ''; }), []);
  return ref;
};

/** Ref for an element that carries `data-onscreen` only while it is on screen (to rest its animations). */
export const useOnScreen = ({ restWhileScrolling = false } = {}) => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    let visible = false;
    let scrolling = false;
    let timer;
    const apply = () => el.toggleAttribute('data-onscreen', visible && !scrolling);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; apply(); });
    io.observe(el);
    const onScroll = () => {
      if (!scrolling) { scrolling = true; apply(); }
      clearTimeout(timer);
      timer = setTimeout(() => { scrolling = false; apply(); }, 180);
    };
    if (restWhileScrolling) window.addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); clearTimeout(timer); window.removeEventListener('scroll', onScroll); };
  }, [restWhileScrolling]);
  return ref;
};

/** Fade and lift in when scrolled into view. */
export const Reveal = ({ children, delay = 0, className = '', as: Comp = 'div', style, ...rest }) => {
  const ref = useEntrance();
  return <Comp ref={ref} className={`reveal ${className}`} style={{ ...style, '--d': `${delay}s` }} {...rest}>{children}</Comp>;
};

/** Headline that flips in character-by-character in 3D. Keeps words intact for wrapping & a11y. */
export const SplitText = ({ text, className = '', delay = 0, stagger = 0.018, as: Comp = 'span' }) => {
  const ref = useEntrance();
  const words = String(text).split(' ');
  let idx = 0;
  return (
    <Comp ref={ref} className={`split ${className}`} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi} className="split-word" aria-hidden="true">
          {[...word].map((ch) => {
            const i = idx++;
            return <span key={i} className="split-char" style={{ '--d': `${(delay + i * stagger).toFixed(3)}s` }}>{ch}</span>;
          })}
          {wi < words.length - 1 && '\u00a0'}
        </span>
      ))}
    </Comp>
  );
};

const calmPointer = () => window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches;

/**
 * Follows the mouse over an element. Measures it once per visit and writes at most once per frame.
 * `move` gets the pointer's place in the element, from 0 to 1 each way, and the element's size.
 */
const usePointer = (move, leave) => {
  const at = useRef({ box: null, raf: 0 });
  useEffect(() => () => cancelAnimationFrame(at.current.raf), []);
  const onPointerMove = (e) => {
    const s = at.current;
    if (e.pointerType === 'touch') return;
    if (!s.box) { if (calmPointer()) return; s.box = e.currentTarget.getBoundingClientRect(); }
    const el = e.currentTarget;
    const { clientX, clientY } = e;
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(() => {
      if (s.box) move(el, (clientX - s.box.left) / s.box.width, (clientY - s.box.top) / s.box.height, s.box);
    });
  };
  const onPointerLeave = (e) => {
    cancelAnimationFrame(at.current.raf);
    at.current.box = null;
    leave(e.currentTarget);
  };
  return { onPointerMove, onPointerLeave };
};

/** Pulls its child toward the pointer. */
export const Magnetic = ({ children, strength = 0.35, className = '' }) => {
  const pointer = usePointer(
    (el, x, y, box) => { el.style.transform = `translate(${((x - 0.5) * box.width * strength).toFixed(1)}px, ${((y - 0.5) * box.height * strength).toFixed(1)}px)`; },
    (el) => { el.style.transform = ''; },
  );
  return <span className={`magnetic ${className}`} {...pointer}>{children}</span>;
};

/** 3D tilt card with a moving glare highlight. */
export const Tilt = ({ children, className = '', max = 10, as: Comp = 'div', ...rest }) => {
  const pointer = usePointer(
    (el, x, y, box) => {
      el.style.transform = `perspective(1000px) rotateX(${(max - y * max * 2).toFixed(2)}deg) rotateY(${(x * max * 2 - max).toFixed(2)}deg)`;
      el.lastElementChild.firstElementChild.style.transform = `translate(${(x * box.width).toFixed(0)}px, ${(y * box.height).toFixed(0)}px)`;
    },
    (el) => { el.style.transform = ''; },
  );
  return (
    <Comp className={`tilt ${className}`} {...pointer} {...rest}>
      {children}
      <span className="tilt-glare" aria-hidden="true"><i /></span>
    </Comp>
  );
};

export const Marquee = ({ items, reverse = false, className = '' }) => (
  <div ref={useOnScreen()} className={`marquee ${className}`} aria-hidden="true">
    <div className={`marquee-track ${reverse ? 'is-reverse' : ''}`}>
      {[...items, ...items].map((it, i) => (
        <span key={i} className="marquee-item">{it}<span className="marquee-star">✦</span></span>
      ))}
    </div>
  </div>
);

/** Primary call-to-action. Renders <Link>, <a>, or <button> depending on props. */
export const Button = ({ to, href, children, variant = 'solid', icon = true, className = '', magnetic = true, ...rest }) => {
  const cls = `btn btn-${variant} ${className}`;
  const inner = (
    <>
      <span className="btn-label">{children}</span>
      {icon && <span className="btn-icon"><ArrowUpRight size={16} /></span>}
    </>
  );
  let el;
  if (to) el = <Link to={to} className={cls} {...rest}>{inner}</Link>;
  else if (href) el = <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...rest}>{inner}</a>;
  else el = <button type="button" className={cls} {...rest}>{inner}</button>;
  return magnetic ? <Magnetic strength={0.2}>{el}</Magnetic> : el;
};

export const Eyebrow = ({ children, className = '' }) => (
  <span className={`eyebrow ${className}`}><span className="eyebrow-dot" />{children}</span>
);

export const SectionHead = ({ eyebrow, title, accent, lead, align = 'left', children }) => (
  <div className={`section-head ${align === 'center' ? 'is-center' : ''}`}>
    {eyebrow && <Reveal><Eyebrow>{eyebrow}</Eyebrow></Reveal>}
    <h2 className="h-section">
      <SplitText text={title} />
      {accent && <> <Reveal as="span" delay={0.25} className="serif-accent">{accent}</Reveal></>}
    </h2>
    {lead && <Reveal delay={0.15}><p className="lead">{lead}</p></Reveal>}
    {children}
  </div>
);

export const Loading = ({ label = 'Loading' }) => (
  <div className="state">
    <span className="orbit-loader" aria-hidden="true"><span /><span /><span /></span>
    <p>{label}…</p>
  </div>
);

export const Empty = ({ icon: Icon, title, body, action }) => (
  <div className="state glass">
    {Icon && <Icon className="state-icon" />}
    <h3>{title}</h3>
    {body && <p>{body}</p>}
    {action}
  </div>
);

export const PageHero = ({ eyebrow, title, accent, lead, children }) => (
  <header className="page-hero container">
    <Reveal><Eyebrow>{eyebrow}</Eyebrow></Reveal>
    <h1 className="h-page">
      <SplitText text={title} />
      {accent && (
        <Reveal as="span" delay={0.2} className="serif-accent block">{accent}</Reveal>
      )}
    </h1>
    {lead && <Reveal delay={0.15}><p className="lead lead-lg">{lead}</p></Reveal>}
    {children}
  </header>
);
