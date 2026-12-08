import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, HandHeart, Church, ArrowRight } from 'lucide-react';
import { KNOW_GOD_STEPS, PRAYER, PRAYED_MESSAGE } from '../content';
import { PageHero, Reveal, Tilt, Eyebrow, SectionHead, Magnetic } from '../ui/motion';

const EASE = [0.16, 1, 0.3, 1];

const NEXT = [
  { icon: BookOpen, title: 'Read the Bible', body: 'Start with the Gospel of John to meet Jesus in His own words.', href: 'https://www.bible.com/bible/111/JHN.1.NIV', label: 'Open John 1' },
  { icon: HandHeart, title: 'Pray daily', body: 'Talk to God honestly, every day. Prayer is simply conversation with your Father.', to: '/contact?subject=prayer', label: 'Ask us to pray with you' },
  { icon: Church, title: 'Join the family', body: 'Faith grows best together. Come this Friday and meet the people of Living Hope.', to: '/contact?subject=visit', label: 'Plan your visit' },
];

export default function KnowGod() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const total = KNOW_GOD_STEPS.length;
  const pct = (active + 1) / total;

  return (
    <>
      <PageHero
        eyebrow="Know God"
        title="The greatest"
        accent="love story ever told."
        lead="Five truths at the heart of the Christian faith. Scroll slowly. This is about you."
      />

      <section className="journey container">
        <aside className="journey-rail" aria-hidden="true">
          <div className="journey-num-wrap">
            <AnimatePresence mode="wait">
              <motion.span
                key={active}
                className="journey-num"
                initial={{ rotateY: -90, opacity: 0, z: -200 }}
                animate={{ rotateY: 0, opacity: 1, z: 0 }}
                exit={{ rotateY: 90, opacity: 0, z: -200 }}
                transition={{ duration: 0.7, ease: EASE }}
              >
                {active + 1}
              </motion.span>
            </AnimatePresence>
            <svg className="journey-ring" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="54" className="ring-bg" />
              <motion.circle
                cx="60" cy="60" r="54" className="ring-fg"
                animate={{ pathLength: pct }}
                transition={{ duration: 0.8, ease: EASE }}
              />
            </svg>
          </div>
          <ol className="journey-list">
            {KNOW_GOD_STEPS.map((s, i) => (
              <li key={s.title} className={i === active ? 'is-active' : i < active ? 'is-done' : ''}>{s.title}</li>
            ))}
          </ol>
        </aside>

        <div className="journey-steps">
          {KNOW_GOD_STEPS.map((s, i) => (
            <motion.article
              key={s.title}
              className={`journey-step ${i === active ? 'is-active' : ''}`}
              onViewportEnter={() => setActive(i)}
              viewport={{ margin: '-45% 0px -45% 0px' }}
            >
              <Reveal><Eyebrow>Step {i + 1} of {total}</Eyebrow></Reveal>
              <Reveal delay={0.05}><h2 className="journey-title">{s.title}</h2></Reveal>
              <Reveal delay={0.1}>
                <blockquote className="journey-verse">
                  “{s.verse}”
                  <cite>{s.ref}</cite>
                </blockquote>
              </Reveal>
              <Reveal delay={0.15}><p className="journey-body">{s.body}</p></Reveal>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="section container">
        <Reveal>
          <div className="prayer">
            <div className="prayer-light" aria-hidden="true" />
            <Eyebrow>Ready to take the next step?</Eyebrow>
            <h2 className="h-section">If this is your moment, <span className="serif-accent">pray this.</span></h2>
            <p className="prayer-text">{PRAYER}</p>
            <div className="prayer-actions">
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  className="btn btn-solid btn-lg"
                  onClick={() => navigate(`/contact?subject=other&message=${encodeURIComponent(PRAYED_MESSAGE)}`)}
                >
                  <span className="btn-label">I prayed this prayer</span>
                  <span className="btn-icon"><ArrowRight size={16} /></span>
                </button>
              </Magnetic>
              <p className="prayer-note">Tell us. We’d love to celebrate with you and help you take your next steps.</p>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section container">
        <SectionHead eyebrow="What’s next" title="Start walking" accent="with Him." />
        <div className="steps">
          {NEXT.map((n, i) => (
            <Reveal key={n.title} delay={i * 0.1}>
              <Tilt className="step glass">
                <n.icon className="step-icon" />
                <h3>{n.title}</h3>
                <p>{n.body}</p>
                {n.href ? (
                  <a href={n.href} target="_blank" rel="noopener noreferrer" className="link-arrow">{n.label} <ArrowRight size={14} /></a>
                ) : (
                  <Link to={n.to} className="link-arrow">{n.label} <ArrowRight size={14} /></Link>
                )}
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
