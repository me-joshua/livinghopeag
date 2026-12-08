import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1];

/** Fade/lift/blur in when scrolled into view. */
export const Reveal = ({ children, delay = 0, y = 40, className = '', as = 'div', once = true, ...rest }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
};

/** Headline that flips in character-by-character in 3D. Keeps words intact for wrapping & a11y. */
export const SplitText = ({ text, className = '', delay = 0, stagger = 0.028, as = 'span', inView = false }) => {
  const reduce = useReducedMotion();
  const Comp = motion[as] || motion.span;
  const words = String(text).split(' ');
  let idx = 0;
  const trigger = inView
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } }
    : { initial: 'hidden', animate: 'show' };
  return (
    <Comp className={`split ${className}`} aria-label={text} {...trigger}>
      {words.map((word, wi) => (
        <span key={wi} className="split-word" aria-hidden="true">
          {[...word].map((ch) => {
            const i = idx++;
            return (
              <motion.span
                key={i}
                className="split-char"
                variants={{
                  hidden: reduce ? { opacity: 0 } : { opacity: 0, y: '0.6em', rotateX: -90, filter: 'blur(6px)' },
                  show: {
                    opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)',
                    transition: { duration: 0.9, ease: EASE, delay: delay + i * stagger },
                  },
                }}
              >
                {ch}
              </motion.span>
            );
          })}
          {wi < words.length - 1 && ' '}
        </span>
      ))}
    </Comp>
  );
};

/** Pulls its child toward the pointer. */
export const Magnetic = ({ children, strength = 0.35, className = '' }) => {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 18, mass: 0.4 });
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.span ref={ref} className={`inline-flex ${className}`} style={{ x, y }} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </motion.span>
  );
};

/** 3D tilt card with a moving glare highlight. */
export const Tilt = ({ children, className = '', max = 10, glare = true, as = 'div', ...rest }) => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 20 });
  const sy = useSpring(py, { stiffness: 180, damping: 20 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const gx = useTransform(sx, (v) => `${v * 100}%`);
  const gy = useTransform(sy, (v) => `${v * 100}%`);
  const onMove = (e) => {
    if (reduce || e.pointerType === 'touch') return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => { px.set(0.5); py.set(0.5); };
  const Comp = motion[as] || motion.div;
  return (
    <Comp
      ref={ref}
      className={`tilt ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      {...rest}
    >
      {children}
      {glare && <motion.span className="tilt-glare" style={{ '--gx': gx, '--gy': gy }} aria-hidden="true" />}
    </Comp>
  );
};

export const Marquee = ({ items, reverse = false, className = '' }) => (
  <div className={`marquee ${className}`} aria-hidden="true">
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
      <SplitText text={title} inView />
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
      <SplitText text={title} delay={0.15} />
      {accent && (
        <motion.span
          className="serif-accent block"
          initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.55 }}
        >
          {accent}
        </motion.span>
      )}
    </h1>
    {lead && <Reveal delay={0.4}><p className="lead lead-lg">{lead}</p></Reveal>}
    {children}
  </header>
);
