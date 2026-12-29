import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { PageHero, Reveal, Tilt, useOnScreen } from '../ui/motion';
import { STORIES, doneStories } from '../learn/stories';
import { FaceOffArt } from '../learn/DavidGoliath';
import { FloodArt } from '../learn/NoahsArk';
import { LionsCover } from '../learn/Daniel';
import { MidnightCover } from '../learn/PaulSilas';
import { H, W } from '../learn/art';
import '../learn/learn.css';

const COVERS = { 'david-and-goliath': FaceOffArt, 'noahs-ark': FloodArt, 'daniel-and-the-lions': LionsCover, 'paul-and-silas': MidnightCover };

/** The picture moves while it is on screen, and holds still during scrolling so the page glides. */
const CoverArt = ({ children }) => (
  <span ref={useOnScreen({ restWhileScrolling: true })} className="learn-cover" aria-hidden="true">
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">{children}</svg>
  </span>
);

export default function Learn() {
  const [done] = useState(doneStories);
  return (
    <>
      <PageHero
        eyebrow="Learn Bible"
        title="Step inside"
        accent="the story."
        lead="Bible stories you can watch, tap and play through, for children and grown-ups together."
      />
      <section className="container learn-list">
        {STORIES.map((s) => {
          const Cover = COVERS[s.slug];
          return (
            <Reveal key={s.slug}>
              <Tilt max={3}>
                <Link to={`/learn/${s.slug}`} className="learn-card glass">
                  <CoverArt><Cover id={`cover-${s.slug}`} /></CoverArt>
                  <span className="learn-info">
                    <span className="chips-row">
                      <span className="chip chip-gold">{s.ref}</span>
                      {done.includes(s.slug) && <span className="chip"><Check size={14} /> Completed</span>}
                    </span>
                    <span className="learn-title" role="heading" aria-level="2">{s.title}</span>
                    <span className="learn-blurb">{s.blurb}</span>
                    <span className="learn-go">{done.includes(s.slug) ? 'Play it again' : 'Start the story'} <ArrowRight size={18} /></span>
                  </span>
                </Link>
              </Tilt>
            </Reveal>
          );
        })}
      </section>
    </>
  );
}
