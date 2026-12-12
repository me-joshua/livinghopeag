import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Video, Youtube } from 'lucide-react';
import { CHURCH } from '../content';
import { PageHero, Reveal, Loading, Empty, Button } from '../ui/motion';
import { MediaCard } from '../ui/blocks';

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'video', label: 'Video' },
  { id: 'audio', label: 'Audio' },
];

export default function Media({ sermons, loading }) {
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const all = useMemo(() => (Array.isArray(sermons) ? sermons : []), [sermons]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((m) => {
      if (filter === 'video' && !m.video_url) return false;
      if (filter === 'audio' && m.video_url) return false;
      if (!term) return true;
      return [m.title, m.description, m.name, m.series, m.scripture].filter(Boolean).join(' ').toLowerCase().includes(term);
    });
  }, [all, filter, q]);

  const showFeatured = filter === 'all' && !q && list.length > 0;
  const [featured, ...rest] = list;
  const grid = showFeatured ? rest : list;

  return (
    <>
      <PageHero
        eyebrow="Messages & media"
        title="The Word,"
        accent="wherever you are."
        lead="Sermons, worship and teaching from Living Hope AG. Watch, listen and share."
      >
        <Reveal delay={0.5} className="hero-actions">
          <Button href={CHURCH.socials.youtube} variant="ghost">Subscribe on YouTube</Button>
        </Reveal>
      </PageHero>

      <section className="section-tight container">
        {loading ? <Loading label="Loading messages" /> : all.length === 0 ? (
          <Empty
            icon={Youtube}
            title="New messages are on the way"
            body="Until they land here, you can find our latest services on our YouTube channel."
            action={<Button href={CHURCH.socials.youtube}>Visit our channel</Button>}
          />
        ) : (
          <>
            <div className="toolbar">
              <div className="segmented" role="tablist" aria-label="Filter media">
                {FILTERS.map((f) => (
                  <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={filter === f.id ? 'is-active' : ''} onClick={() => setFilter(f.id)}>
                    {filter === f.id && <motion.span layoutId="seg-media" className="segmented-pill" />}
                    <span className="relative">{f.label}</span>
                  </button>
                ))}
              </div>
              <label className="search">
                <Search size={16} />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, speaker, scripture…" aria-label="Search media" />
              </label>
            </div>

            {list.length === 0 ? (
              <Empty icon={Video} title="Nothing matches that" body="Try a different word or switch the filter." />
            ) : (
              <>
                {showFeatured && (
                  <Reveal className="mb-10"><MediaCard m={featured} featured /></Reveal>
                )}
                <motion.div layout className="media-grid">
                  <AnimatePresence mode="popLayout">
                    {grid.map((m, i) => (
                      <motion.div
                        key={m.id || i}
                        layout
                        initial={{ opacity: 0, scale: 0.92, y: 30 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: Math.min(i, 8) * 0.04 }}
                      >
                        <MediaCard m={m} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
