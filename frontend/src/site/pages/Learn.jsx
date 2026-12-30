import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { PageHero, Reveal, useOnScreen } from '../ui/motion';
import { STORIES, doneStories } from '../learn/stories';
import { FaceOffArt } from '../learn/DavidGoliath';
import { FloodArt } from '../learn/NoahsArk';
import { StarsCover } from '../learn/Abraham';
import { LionsCover } from '../learn/Daniel';
import { MidnightCover } from '../learn/PaulSilas';
import { H, W } from '../learn/art';
import '../learn/learn.css';

const COVERS = {
  'noahs-ark': FloodArt,
  'abrahams-call-and-test': StarsCover,
  'david-and-goliath': FaceOffArt,
  'daniel-and-the-lions': LionsCover,
  'paul-and-silas': MidnightCover,
};

/** The picture moves while it is on screen, and holds still during scrolling so the page glides. */
const CoverArt = ({ children }) => (
  <span ref={useOnScreen({ restWhileScrolling: true })} className="learn-cover" aria-hidden="true">
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">{children}</svg>
  </span>
);

export default function Learn() {
  const [done] = useState(doneStories);
  return (
    <div className="learn-page">
      <PageHero
        eyebrow="Learn Bible"
        title="Step inside"
        accent="the story."
        lead="Bible stories you can watch, tap and play through, for children and grown-ups together."
      />
      <section className="container learn-list">
        {STORIES.map((s, i) => {
          const Cover = COVERS[s.slug];
          return (
            <Reveal key={s.slug} delay={(i % 3) * 0.06}>
              <Link to={`/learn/${s.slug}`} className="learn-card glass">
                <CoverArt><Cover id={`cover-${s.slug}`} /></CoverArt>
                <span className="learn-info">
                  <span className="learn-ref">{s.ref}{done.includes(s.slug) && <span className="learn-done"><Check size={14} /> Completed</span>}</span>
                  <span className="learn-title" role="heading" aria-level="2">{s.title}</span>
                </span>
                <ArrowRight className="learn-go" size={20} aria-hidden="true" />
              </Link>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}
