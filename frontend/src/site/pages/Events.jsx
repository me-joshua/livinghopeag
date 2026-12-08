import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { PageHero, Reveal, Loading, Empty, SectionHead, Button } from '../ui/motion';
import { EventRow, PastEventCard, categoryLabel } from '../ui/blocks';

const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

export default function Events({ events, loading }) {
  const [cat, setCat] = useState('all');
  const all = Array.isArray(events) ? events : [];

  const cats = useMemo(() => ['all', ...new Set(all.map((e) => e.category).filter(Boolean))], [all]);
  const filtered = cat === 'all' ? all : all.filter((e) => e.category === cat);
  const today = startOfToday();
  const upcoming = filtered.filter((e) => new Date(e.date) >= today).sort((a, b) => new Date(a.date) - new Date(b.date));
  const past = filtered.filter((e) => new Date(e.date) < today).sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <>
      <PageHero
        eyebrow="Events"
        title="Save the"
        accent="date."
        lead="Conferences, fellowships, outreach and special services. Tap any event for details, photos and to add it to your calendar."
      />

      <section className="section-tight container">
        {loading ? <Loading label="Loading events" /> : all.length === 0 ? (
          <Empty icon={Calendar} title="No events on the calendar yet" body="Our weekly gatherings run every week, and special events will appear here as soon as they’re announced." action={<Button to="/#rhythm" variant="ghost">See weekly gatherings</Button>} />
        ) : (
          <>
            {cats.length > 2 && (
              <div className="toolbar">
                <div className="chips-row" role="tablist" aria-label="Filter by category">
                  {cats.map((c) => (
                    <button key={c} type="button" role="tab" aria-selected={cat === c} className={`chip chip-btn ${cat === c ? 'is-active' : ''}`} onClick={() => setCat(c)}>
                      {c === 'all' ? 'All events' : categoryLabel(c)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-20">
              <SectionHead eyebrow={`${upcoming.length} upcoming`} title="Coming" accent="up." />
              {upcoming.length === 0 ? (
                <Empty icon={Calendar} title="Nothing scheduled in this category" body="Check back soon, or explore past events below." />
              ) : (
                <div className="event-list">
                  {upcoming.map((e, i) => <EventRow key={e.id || i} e={e} index={i} />)}
                </div>
              )}
            </div>

            {past.length > 0 && (
              <div>
                <SectionHead eyebrow="Archive" title="Moments" accent="we shared." lead="Relive past events through their photo galleries." />
                <motion.div className="past-grid">
                  {past.map((e, i) => (
                    <Reveal key={e.id || i} delay={(i % 3) * 0.08}><PastEventCard e={e} /></Reveal>
                  ))}
                </motion.div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
