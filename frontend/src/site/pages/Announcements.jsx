import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Megaphone } from 'lucide-react';
import { isNewAnnouncement } from '../lib/time';
import { PageHero, Loading, Empty } from '../ui/motion';
import { AnnouncementCard } from '../ui/blocks';

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  { id: 'new', label: 'This week', test: (a) => isNewAnnouncement(a.date) },
  { id: 'events', label: 'With events', test: (a) => !!a.event_id || !!a.event_date },
];

export default function Announcements({ announcements, loading, onPoster }) {
  const [f, setF] = useState('all');
  const all = Array.isArray(announcements) ? announcements : [];
  const list = all.filter(FILTERS.find((x) => x.id === f).test);

  return (
    <>
      <PageHero eyebrow="Announcements" title="What’s new at" accent="Living Hope." lead="Notices, schedule changes and news from the church family, newest first." />
      <section className="section-tight container">
        {loading ? <Loading label="Loading announcements" /> : all.length === 0 ? (
          <Empty icon={Megaphone} title="No announcements yet" body="Check back soon for the latest updates from Living Hope AG." />
        ) : (
          <>
            <div className="toolbar">
              <div className="segmented" role="tablist" aria-label="Filter announcements">
                {FILTERS.map((x) => (
                  <button key={x.id} type="button" role="tab" aria-selected={f === x.id} className={f === x.id ? 'is-active' : ''} onClick={() => setF(x.id)}>
                    {f === x.id && <motion.span layoutId="seg-ann" className="segmented-pill" />}
                    <span className="relative">{x.label}</span>
                  </button>
                ))}
              </div>
            </div>
            {list.length === 0 ? (
              <Empty icon={Megaphone} title="Nothing here right now" body="Try another filter." />
            ) : (
              <div className="ann-grid">
                {list.map((a, i) => <AnnouncementCard key={a.id} a={a} index={i} onPoster={onPoster} />)}
              </div>
            )}
          </>
        )}
      </section>
    </>
  );
}
