import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHero, Reveal, Loading, Empty, SectionHead, Button } from '../ui/motion';
import { dayOf, isUpcomingDay } from '../lib/time';
import { EventRow, PastEventCard, categoryLabel } from '../ui/blocks';

/** 3 / 2 / 1 masonry columns depending on width. */
const useColumns = () => {
  const get = () => (window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1);
  const [n, setN] = useState(get);
  useEffect(() => {
    const on = () => setN(get());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return n;
};

export default function Events({ events, loading }) {
  const [cat, setCat] = useState('all');
  const cols = useColumns();
  const all = useMemo(() => (Array.isArray(events) ? events : []), [events]);

  const cats = useMemo(() => ['all', ...new Set(all.map((e) => e.category).filter(Boolean))], [all]);
  const filtered = cat === 'all' ? all : all.filter((e) => e.category === cat);
  const upcoming = filtered.filter((e) => isUpcomingDay(e.date)).sort((a, b) => dayOf(a.date) - dayOf(b.date));
  const past = filtered.filter((e) => !isUpcomingDay(e.date)).sort((a, b) => dayOf(b.date) - dayOf(a.date));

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

            {upcoming.length > 0 ? (
              <div className="events-upcoming">
                <SectionHead eyebrow={`${upcoming.length} upcoming`} title="Coming" accent="up." />
                <div className="event-list">
                  {upcoming.map((e, i) => <EventRow key={e.id || i} e={e} index={i} />)}
                </div>
              </div>
            ) : (
              <Reveal>
                <div className="events-none glass">
                  <span className="events-none-icon"><Calendar size={20} /></span>
                  <p><strong>No upcoming events right now.</strong> Our weekly gatherings continue as usual.</p>
                  <Link to="/#rhythm" className="link-arrow">Weekly gatherings <ArrowRight size={14} /></Link>
                </div>
              </Reveal>
            )}

            {past.length > 0 && (
              <div className="events-past">
                <SectionHead eyebrow="Archive" title="Moments" accent="we shared." lead="Relive past events through their photo galleries." />
                <div className="past-masonry" style={{ '--cols': cols }}>
                  {Array.from({ length: cols }, (_, c) => (
                    <div className="past-col" key={c}>
                      {past.filter((_, i) => i % cols === c).map((e, j) => (
                        <Reveal key={e.id || `${c}-${j}`} delay={c * 0.08}><PastEventCard e={e} /></Reveal>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
