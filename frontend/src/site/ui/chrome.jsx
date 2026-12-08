import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import { Youtube, Instagram, Mail, Phone, ArrowUpRight, X } from 'lucide-react';
import { CHURCH, NAV } from '../content';
import { GATHERINGS } from '../lib/time';
import { Magnetic } from './motion';

const EASE = [0.16, 1, 0.3, 1];

/* ------------------------------ Smooth scroll ------------------------------ */
let lenisInstance = null;
export const scrollToTop = (immediate = true) => {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate });
  else window.scrollTo(0, 0);
};
export const scrollToEl = (el, offset = -90) => {
  if (!el) return;
  if (lenisInstance) lenisInstance.scrollTo(el, { offset, duration: 1.4 });
  else el.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

export const SmoothScroll = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    lenisInstance = lenis;
    let raf;
    const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisInstance = null; };
  }, []);
  useEffect(() => { scrollToTop(true); }, [pathname]);
  return null;
};

export const lockScroll = (locked) => {
  if (lenisInstance) { if (locked) lenisInstance.stop(); else lenisInstance.start(); }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
};

/* --------------------------------- Loader --------------------------------- */
export const Loader = ({ done }) => (
  <AnimatePresence>
    {!done && (
      <motion.div
        className="loader"
        initial={{ clipPath: 'inset(0 0 0% 0)' }}
        exit={{ clipPath: 'inset(0 0 100% 0)' }}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      >
        <motion.div
          className="loader-mark"
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(12px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, ease: EASE }}
        >
          <span className="loader-glow" />
          <img src="/images/logo/lhag-logo.png" alt="" />
        </motion.div>
        <div className="loader-word">
          {'Living Hope'.split('').map((c, i) => (
            <motion.span
              key={i}
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.04 }}
            >
              {c === ' ' ? ' ' : c}
            </motion.span>
          ))}
        </div>
        <div className="loader-bar"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.5, ease: 'easeInOut' }} /></div>
      </motion.div>
    )}
  </AnimatePresence>
);

/* --------------------------------- Cursor --------------------------------- */
export const Cursor = () => {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    document.documentElement.classList.add('has-cursor');
    let x = window.innerWidth / 2; let y = window.innerHeight / 2; let rx = x; let ry = y; let raf;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      const interactive = e.target.closest?.('a, button, [role="button"], input, textarea, select, label, .tilt');
      ring.current?.classList.toggle('is-hover', !!interactive);
    };
    const down = () => ring.current?.classList.add('is-down');
    const up = () => ring.current?.classList.remove('is-down');
    const loop = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      document.documentElement.classList.remove('has-cursor');
    };
  }, []);
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
};

/* ---------------------------------- Nav ----------------------------------- */
export const Nav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { lockScroll(open); return () => lockScroll(false); }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (to) => (to === '/' ? pathname === '/' || pathname === '/home' : pathname.startsWith(to));

  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <Link to="/" className="nav-brand" aria-label="Living Hope AG home">
          <span className="nav-logo"><img src="/images/logo/lhag-logo.png" alt="" /></span>
          <span className="nav-name">Living Hope <em>AG</em></span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {NAV.filter((n) => n.to !== '/').map((item) => (
            <NavLink key={item.to} to={item.to} className={`nav-link ${isActive(item.to) ? 'is-active' : ''}`}>
              {isActive(item.to) && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <Magnetic strength={0.25}>
            <Link to="/contact?subject=visit" className="nav-cta">Plan a visit</Link>
          </Magnetic>
          <button type="button" className={`nav-burger ${open ? 'is-open' : ''}`} onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
            <span /><span />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: 'circle(0% at calc(100% - 44px) 40px)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 44px) 40px)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 44px) 40px)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <button type="button" className="menu-close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
            <nav className="menu-links">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ y: 60, opacity: 0, rotateX: -50 }}
                  animate={{ y: 0, opacity: 1, rotateX: 0 }}
                  transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.05 }}
                >
                  <Link to={item.to} className={`menu-link ${isActive(item.to) ? 'is-active' : ''}`}>
                    <span className="menu-index">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div className="menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
              <a href={`tel:${CHURCH.phones[0].tel}`}><Phone size={16} /> {CHURCH.phones[0].display}</a>
              <a href={CHURCH.socials.youtube} target="_blank" rel="noopener noreferrer"><Youtube size={16} /> YouTube</a>
              <a href={CHURCH.socials.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={16} /> Instagram</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/* --------------------------------- Footer --------------------------------- */
export const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-cta">
        <p className="eyebrow"><span className="eyebrow-dot" />Fridays · 10:00 AM · Oman time</p>
        <h2 className="footer-title">
          Come as you are.<br />
          <span className="serif-accent">Leave with hope.</span>
        </h2>
        <Magnetic strength={0.3}>
          <Link to="/contact?subject=visit" className="footer-orb" aria-label="Plan your visit">
            <span>Plan your<br />visit</span>
            <ArrowUpRight />
          </Link>
        </Magnetic>
      </div>

      <div className="footer-grid">
        <div>
          <h4>Gatherings</h4>
          <ul>
            {GATHERINGS.map((g) => (
              <li key={g.id}><strong>{g.short}</strong><span>{g.when}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Talk to us</h4>
          <ul>
            {CHURCH.phones.map((p) => (
              <li key={p.tel}><a href={`tel:${p.tel}`}><Phone size={14} /> {p.display}</a></li>
            ))}
            <li><a href={`mailto:${CHURCH.email}`}><Mail size={14} /> {CHURCH.email}</a></li>
          </ul>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer-links">
            {NAV.slice(1).map((n) => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}
            <li><Link to="/announcements">Announcements</Link></li>
          </ul>
        </div>
        <div>
          <h4>Follow</h4>
          <div className="footer-social">
            <a href={CHURCH.socials.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube"><Youtube /></a>
            <a href={CHURCH.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram /></a>
          </div>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true">Living Hope</div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} {CHURCH.long}</span>
        <span>{CHURCH.tagline}</span>
      </div>
    </div>
  </footer>
);

/* ------------------------------ Poster overlay ----------------------------- */
export const PosterOverlay = ({ open, data, loading, onLoaded, onClose }) => {
  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => { lockScroll(false); window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" className="overlay-close" onClick={onClose} aria-label="Close poster"><X /></button>
          <motion.div
            className="overlay-poster"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.85, rotateX: 20, opacity: 0 }}
            animate={{ scale: 1, rotateX: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {data.thumbnailUrl && loading && <img src={data.thumbnailUrl} alt="" className="overlay-blur" />}
            <img src={data.url} alt={data.title || 'Announcement poster'} onLoad={onLoaded} onError={onLoaded} />
            {loading && <span className="orbit-loader overlay-spinner"><span /><span /><span /></span>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
