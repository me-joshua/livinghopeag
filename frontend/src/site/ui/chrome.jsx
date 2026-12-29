import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Youtube, Facebook, Instagram, Mail, Phone, ArrowUpRight, X } from 'lucide-react';
import { CHURCH, NAV } from '../content';
import { GATHERINGS } from '../lib/time';
import { useBackToClose } from '../lib/useBackToClose';
import { sceneState } from '../three/sceneState';
import { Magnetic } from './motion';

const EASE = [0.16, 1, 0.3, 1];

/* ---------------------------------- Scroll --------------------------------- */
// The browser's own scrolling: it keeps up with the wheel or finger even while the page is busy.
export const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'instant' });

export const scrollToEl = (el, offset = -90) => {
  if (!el) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: calm ? 'instant' : 'smooth' });
};

/** Freezes the page behind a menu, dialog or photo. The hidden 3D scene rests too. */
export const lockScroll = (locked) => {
  sceneState.overlay = locked;
  document.documentElement.style.overflow = locked ? 'hidden' : '';
};

/* --------------------------------- Loader --------------------------------- */
const SEEN = 'lhag-intro';
const seenIntro = () => { try { return !!sessionStorage.getItem(SEEN); } catch { return true; } };
const INTRO_MS = 750;
const LEAVE_MS = 450; // same as loader-leave in site.css

/** The logo intro: short, once per visit, and never waiting for anything to load. */
export const Loader = () => {
  const [phase, setPhase] = useState(() => (seenIntro() ? 'gone' : 'show')); // show → leave → gone
  useEffect(() => {
    if (phase === 'gone') return undefined;
    try { sessionStorage.setItem(SEEN, '1'); } catch { /* storage blocked */ }
    const id = setTimeout(() => setPhase(phase === 'show' ? 'leave' : 'gone'), phase === 'show' ? INTRO_MS : LEAVE_MS);
    return () => clearTimeout(id);
  }, [phase]);
  if (phase === 'gone') return null;
  return (
    <div className={`loader ${phase === 'leave' ? 'is-leaving' : ''}`} aria-hidden="true">
      <div className="loader-mark">
        <span className="loader-glow" />
        <img src="/images/logo/lhag-logo-intro.webp" width="361" height="380" alt="" />
      </div>
      <div className="loader-word">
        {[...'Living Hope'].map((c, i) => <span key={i} style={{ '--d': `${i * 0.02}s` }}>{c === ' ' ? '\u00a0' : c}</span>)}
      </div>
      <div className="loader-bar"><span /></div>
    </div>
  );
};

/* ---------------------------------- Nav ----------------------------------- */
/** A small red Bible. Its cover opens on hover, and stays open on the Bible page. */
const BibleButton = ({ isOpen }) => (
  <Link to="/bible" className={`nav-bible ${isOpen ? 'is-open' : ''}`} aria-label="Read Bible" aria-current={isOpen ? 'page' : undefined}>
    <span className="nav-book" aria-hidden="true">
      <span className="nav-book-ribbon" />
      <span className="nav-book-pages" />
      <span className="nav-book-cover"><svg viewBox="0 0 12 16"><path d="M6 1v14M1.5 5.5h9" /></svg></span>
    </span>
    <span className="nav-bible-label">Read Bible</span>
  </Link>
);

export const Nav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { lockScroll(open); return () => lockScroll(false); }, [open]);
  useBackToClose(open, () => setOpen(false));
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (to) => (to === '/' ? pathname === '/' || pathname === '/home' : pathname.startsWith(to));

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <header className={`nav ${scrolled ? 'is-scrolled' : ''}`}>
        <Link to="/" className="nav-brand" aria-label="Living Hope AG home">
          <span className="nav-logo"><img src="/images/logo/lhag-logo-nav.png" srcSet="/images/logo/lhag-logo-nav.png 1x, /images/logo/lhag-logo-nav@2x.png 2x" width="42" height="42" alt="" /></span>
          <span className="nav-name">Living Hope <em>AG</em></span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {NAV.filter((n) => n.to !== '/' && !n.corner).map((item) => (
            <NavLink key={item.to} to={item.to} className={`nav-link ${item.highlight ? 'is-highlight' : ''} ${isActive(item.to) ? 'is-active' : ''}`}>
              {isActive(item.to) && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
              <span className="relative">{item.highlight && <BookOpen size={15} aria-hidden="true" />}{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          <Magnetic strength={0.25}>
            <Link to="/contact?subject=visit" className="nav-cta">Plan a visit</Link>
          </Magnetic>
          <BibleButton isOpen={isActive('/bible')} />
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
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
          >
            <button type="button" className="menu-close" onClick={() => setOpen(false)} aria-label="Close menu"><X /></button>
            <nav className="menu-links">
              {NAV.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ y: 30, opacity: 0, rotateX: -30 }}
                  animate={{ y: 0, opacity: 1, rotateX: 0 }}
                  transition={{ duration: 0.4, ease: EASE, delay: 0.08 + i * 0.02 }}
                >
                  <Link to={item.to} replace onClick={() => setOpen(false)} className={`menu-link ${isActive(item.to) ? 'is-active' : ''}`}>
                    <span className="menu-index">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                    {item.highlight && <span className="menu-tag" aria-hidden="true"><BookOpen size={18} /></span>}
                  </Link>
                </motion.div>
              ))}
            </nav>
            <motion.div className="menu-foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
              <span className="menu-call">
                <Phone size={16} />
                {CHURCH.phones.map((p, i) => (
                  <React.Fragment key={p.tel}>
                    {i > 0 && <span className="menu-call-sep" aria-hidden="true">/</span>}
                    <a href={`tel:${p.tel}`}>{p.display}</a>
                  </React.Fragment>
                ))}
              </span>
              <a href={CHURCH.socials.youtube} target="_blank" rel="noopener noreferrer"><Youtube size={16} /> YouTube</a>
              <a href={CHURCH.socials.facebook} target="_blank" rel="noopener noreferrer"><Facebook size={16} /> Facebook</a>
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
            <li className="footer-call">
              <span className="footer-call-label"><Phone size={14} /> Call us</span>
              {CHURCH.phones.map((p) => <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>)}
            </li>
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
            <a href={CHURCH.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook /></a>
            <a href={CHURCH.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram /></a>
          </div>
        </div>
      </div>

      <div className="footer-wordmark" aria-hidden="true"><span>Living Hope</span></div>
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
  useBackToClose(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <button type="button" className="overlay-close" onClick={onClose} aria-label="Close poster"><X /></button>
          <motion.div
            className="overlay-poster"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.85, rotateX: 20, opacity: 0 }}
            animate={{ scale: 1, rotateX: 0, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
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
