import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Users, Moon, Star } from 'lucide-react';
import { VALUES } from '../content';
import { GATHERINGS } from '../lib/time';
import { PageHero, Reveal, SectionHead, Tilt, Button, Eyebrow } from '../ui/motion';

const MINISTRY_ICONS = { friday: Star, kids: Users, allnight: Moon };

export default function About({ image, imageIndex, poolSize, onNext, onImgLoad, onImgError }) {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title="A family built on"
        accent="living hope."
        lead="We are a community of believers passionate about experiencing and sharing the life-changing love of Jesus Christ."
      />

      <section className="section-tight container about-split">
        <Reveal className="about-photo-wrap">
          <button type="button" className="about-photo" onClick={onNext} aria-label="Show another photo">
            <AnimatePresence mode="popLayout">
              {image && (
                <motion.img
                  key={image}
                  src={image}
                  alt="Life at Living Hope AG"
                  onLoad={onImgLoad}
                  onError={onImgError}
                  initial={{ opacity: 0, scale: 1.12, rotateY: -14 }}
                  animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                  exit={{ opacity: 0, scale: 0.94, rotateY: 14 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
            </AnimatePresence>
            {poolSize > 1 && <span className="about-photo-count">{imageIndex + 1} / {poolSize}</span>}
          </button>
        </Reveal>
        <div className="about-copy">
          <Reveal><Eyebrow>Life at Living Hope AG</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <p className="lead lead-lg">
              We believe in creating a warm, welcoming place where everyone can grow in their relationship with God. Our community is built on love, acceptance, and the transforming power of Christ’s message.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="body-copy">
              Our name comes from the hope we have in Jesus Christ: the eternal life and future He offers. Whether you’re seeking spiritual growth, community, or simply exploring faith, you’ll find a place here.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <blockquote className="pull-quote serif-accent">“Come as you are, and discover the hope that changes everything.”</blockquote>
          </Reveal>
        </div>
      </section>

      <section className="section container">
        <SectionHead eyebrow="Ministries" title="How we" accent="gather." lead="Three rhythms that shape our church family." />
        <div className="steps">
          {GATHERINGS.map((g, i) => {
            const Icon = MINISTRY_ICONS[g.id];
            return (
              <Reveal key={g.id} delay={i * 0.1}>
                <Tilt className="step glass">
                  <Icon className="step-icon" />
                  <h3>{g.name}</h3>
                  <p>{g.blurb}</p>
                  <span className="chip chip-gold">{g.when}</span>
                </Tilt>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="section container">
        <SectionHead eyebrow="What we value" title="Four words we" accent="live by." />
        <div className="values">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className="value">
                <span className="value-n">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="value-title">{v.title}</h3>
                <p>{v.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="center-actions">
          <Button to="/contact?subject=visit">Visit this Friday</Button>
          <Button to="/knowgod" variant="ghost">Explore faith</Button>
        </Reveal>
      </section>
    </>
  );
}
