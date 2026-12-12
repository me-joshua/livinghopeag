import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, HeartHandshake, Sparkles } from 'lucide-react';
import { CHURCH, FIRST_VISIT, SCRIPTURES } from '../content';
import { GATHERINGS, isLiveNow, dayAndDate, dayOf, isUpcomingDay } from '../lib/time';
import { Reveal, SplitText, Button, Marquee, SectionHead, Tilt, Eyebrow } from '../ui/motion';
import { NextGathering, BibleStudyCard, AnnouncementCard, MediaCard, EventRow, useNow, studyIsUpcoming } from '../ui/blocks';
import { scrollToEl } from '../ui/chrome';

const EASE = [0.16, 1, 0.3, 1];

const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  // The "Scroll" cue leaves as soon as the visitor starts scrolling.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section ref={ref} className="hero">
      <motion.div className="hero-inner container" style={{ y, opacity, scale }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.1 }}>
          <Eyebrow>{CHURCH.long} · Oman</Eyebrow>
        </motion.div>
        <h1 className="h-hero">
          <SplitText text="Hope that" delay={0.25} className="block" />
          <SplitText text="never runs dry." delay={0.55} className="block serif-accent" stagger={0.022} />
        </h1>
        <motion.p
          className="hero-verse"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 1.1 }}
        >
          “Whoever drinks the water I give them will never thirst.” <cite>John 4:14</cite>
        </motion.p>
        <motion.div
          className="hero-actions"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 1.3 }}
        >
          <Button to="/contact?subject=visit">Plan your first visit</Button>
          <Button href={CHURCH.socials.youtube} variant="ghost">Watch on YouTube</Button>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: EASE, delay: 1.5 }}
        >
          <NextGathering />
        </motion.div>
      </motion.div>
      <motion.button
        type="button"
        className="hero-scroll"
        onClick={() => scrollToEl(document.getElementById('after-hero'), -40)}
        initial={{ opacity: 0 }}
        animate={scrolled ? { opacity: 0, y: 24, pointerEvents: 'none' } : { opacity: 1, y: 0, pointerEvents: 'auto' }}
        transition={scrolled ? { duration: 0.35, ease: 'easeOut' } : { delay: 2 }}
        tabIndex={scrolled ? -1 : 0}
        aria-hidden={scrolled}
        aria-label="Scroll to content"
      >
        <span>Scroll</span><ArrowDown size={16} />
      </motion.button>
    </section>
  );
};

const Rhythm = () => {
  const now = useNow(30000);
  return (
    <section id="rhythm" className="section container">
      <SectionHead
        eyebrow="The rhythm of our week"
        title="Three ways to"
        accent="gather."
        lead="Every gathering is open to you, whether it’s your first time or your hundredth. Times are Oman time."
      />
      <div className="rhythm">
        {GATHERINGS.map((g, i) => {
          const start = g.next(now);
          const live = isLiveNow(start, g.durationH, now);
          return (
            <Reveal key={g.id} delay={i * 0.08}>
              <div className={`rhythm-row ${live ? 'is-live' : ''}`}>
                <span className="rhythm-n">{String(i + 1).padStart(2, '0')}</span>
                <div className="rhythm-name">
                  <h3>{g.name}</h3>
                  <p>{g.blurb}</p>
                </div>
                <div className="rhythm-when">
                  <span>{g.when}</span>
                  <strong>{live ? 'Happening now' : `Next: ${dayAndDate(start, now)}`}</strong>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
};

const FirstVisit = () => (
  <section className="section container">
    <SectionHead
      eyebrow="New here?"
      title="Your first Friday,"
      accent="made simple."
      lead="Walking into a new church can feel like a lot. Here’s exactly what happens, so you can just come."
    />
    <div className="steps">
      {FIRST_VISIT.map((s, i) => (
        <Reveal key={s.n} delay={i * 0.1}>
          <Tilt className="step glass">
            <span className="step-n">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
            {s.cta.to.startsWith('#') ? (
              <button type="button" className="link-arrow" onClick={() => scrollToEl(document.querySelector(s.cta.to))}>
                {s.cta.label} <ArrowRight size={14} />
              </button>
            ) : (
              <Link to={s.cta.to} className="link-arrow">{s.cta.label} <ArrowRight size={14} /></Link>
            )}
          </Tilt>
        </Reveal>
      ))}
    </div>
  </section>
);

const Happening = ({ announcements, loading, events, onPoster }) => {
  const upcoming = (events || [])
    .filter((e) => isUpcomingDay(e.date))
    .sort((a, b) => dayOf(a.date) - dayOf(b.date))
    .slice(0, 2);
  const list = (Array.isArray(announcements) ? announcements : []).slice(0, 3);
  if (loading || (list.length === 0 && upcoming.length === 0)) return null;

  return (
    <section className="section container">
      <SectionHead eyebrow="What’s happening" title="News from" accent="the family.">
        <div className="section-head-actions">
          <Link to="/announcements" className="link-arrow">All announcements <ArrowRight size={14} /></Link>
          <Link to="/events" className="link-arrow">All events <ArrowRight size={14} /></Link>
        </div>
      </SectionHead>
      {upcoming.length > 0 && (
        <div className="event-list mb-10">
          {upcoming.map((e, i) => <EventRow key={e.id} e={e} index={i} />)}
        </div>
      )}
      {list.length > 0 && (
        <div className="ann-grid">
          {list.map((a, i) => <AnnouncementCard key={a.id} a={a} index={i} onPoster={onPoster} />)}
        </div>
      )}
    </section>
  );
};

const LatestMessage = ({ sermons }) => {
  const latest = (Array.isArray(sermons) ? sermons : [])[0];
  if (!latest) return null;
  return (
    <section className="section container">
      <SectionHead eyebrow="Latest message" title="Missed Friday?" accent="Catch up here.">
        <div className="section-head-actions">
          <Link to="/media" className="link-arrow">All messages <ArrowRight size={14} /></Link>
        </div>
      </SectionHead>
      <Reveal><MediaCard m={latest} featured /></Reveal>
    </section>
  );
};

const LifeTogether = ({ photos }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], ['5%', '-25%']);
  const x2 = useTransform(scrollYProgress, [0, 1], ['-25%', '5%']);
  if (photos.length < 3) return null;
  const half = Math.ceil(photos.length / 2);
  const rows = [photos.slice(0, half), photos.slice(half).length ? photos.slice(half) : photos];
  return (
    <section ref={ref} className="section life">
      <div className="container">
        <SectionHead eyebrow="Life together" title="This is" accent="us.">
          <div className="section-head-actions">
            <Link to="/gallery" className="link-arrow">Open the gallery <ArrowRight size={14} /></Link>
          </div>
        </SectionHead>
      </div>
      {rows.map((row, r) => (
        <motion.div key={r} className="life-row" style={{ x: r === 0 ? x1 : x2 }}>
          {[...row, ...row].slice(0, 8).map((p, i) => (
            <Link to="/gallery" key={`${r}-${i}`} className="life-photo">
              <img src={p} alt="" loading="lazy" />
            </Link>
          ))}
        </motion.div>
      ))}
    </section>
  );
};

const Pathways = () => (
  <section className="section container">
    <div className="pathways">
      <Reveal>
        <Tilt className="pathway glass">
          <Sparkles className="pathway-icon" />
          <Eyebrow>Exploring faith?</Eyebrow>
          <h3>Who is Jesus, and what does He have to do with me?</h3>
          <p>Five short steps through the heart of the Gospel, with the verses behind each one.</p>
          <Button to="/knowgod">Know God</Button>
        </Tilt>
      </Reveal>
      <Reveal delay={0.1}>
        <Tilt className="pathway glass">
          <HeartHandshake className="pathway-icon" />
          <Eyebrow>Carrying something?</Eyebrow>
          <h3>Let us pray with you. You don’t have to walk through it alone.</h3>
          <p>Send a prayer request. It reaches our pastoral team directly and stays confidential.</p>
          <Button to="/contact?subject=prayer" variant="ghost">Send a prayer request</Button>
        </Tilt>
      </Reveal>
    </div>
  </section>
);

export default function Home({ announcements, isAnnouncementsLoading, events, sermons, activeBibleStudy, galleryItems, heroImages, onPoster }) {
  const photos = [
    ...(galleryItems || []).filter((g) => g.type !== 'video').slice(0, 10).map((g) => g.thumbnail || g.url),
    ...heroImages,
  ].filter(Boolean);

  return (
    <>
      <Hero />
      <div id="after-hero" />
      {studyIsUpcoming(activeBibleStudy) && (
        <section className="section-tight container">
          <BibleStudyCard study={activeBibleStudy} />
        </section>
      )}
      <Marquee items={SCRIPTURES.map(([t, r]) => `${t} (${r})`)} />
      <FirstVisit />
      <Rhythm />
      <Happening announcements={announcements} loading={isAnnouncementsLoading} events={events} onPoster={onPoster} />
      <LatestMessage sermons={sermons} />
      <LifeTogether photos={photos} />
      <Pathways />
    </>
  );
}
