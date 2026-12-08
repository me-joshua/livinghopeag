import React from 'react';
import { HandHeart, Users, Globe } from 'lucide-react';
import { PageHero, Reveal, SectionHead, Tilt, Button } from '../ui/motion';

const IMPACT = [
  { icon: HandHeart, title: 'Worship & the Word', body: 'Keeping our Friday gatherings, all-night prayer and online Bible studies running every week.' },
  { icon: Users, title: 'The next generation', body: 'Resources, materials and care for our Sunday Kids’ Meeting.' },
  { icon: Globe, title: 'Mission & outreach', body: 'Sharing the Gospel and practical love with our community and beyond.' },
];

export default function Give() {
  return (
    <>
      <PageHero
        eyebrow="Give"
        title="Generosity is"
        accent="worship."
        lead="Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver. (2 Corinthians 9:7)"
      />

      <section className="section-tight container">
        <Reveal>
          <div className="give-status glass">
            <span className="chip chip-gold">Online giving · Coming soon</span>
            <h2 className="h-section">A secure way to give online <span className="serif-accent">is on its way.</span></h2>
            <p className="lead">
              We’re preparing a safe, simple giving experience. Until it’s ready, you can give in person at our Friday service, or message us and we’ll gladly share how.
            </p>
            <div className="hero-actions">
              <Button to={`/contact?subject=other&message=${encodeURIComponent('I would like to know how I can give to Living Hope AG.')}`}>Ask how to give</Button>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="section container">
        <SectionHead eyebrow="Where it goes" title="Your giving" accent="at work." />
        <div className="steps">
          {IMPACT.map((x, i) => (
            <Reveal key={x.title} delay={i * 0.1}>
              <Tilt className="step glass">
                <x.icon className="step-icon" />
                <h3>{x.title}</h3>
                <p>{x.body}</p>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
