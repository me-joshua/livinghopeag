import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, CalendarPlus, Clock, ImageIcon, Phone, Share2 } from 'lucide-react';
import GalleryLightbox from '../../components/GalleryLightbox';
import { extractDriveFolderId } from '../lib/drive';
import { downloadIcs, formatDay, isUpcomingDay } from '../lib/time';
import { Eyebrow, Reveal, Loading, Empty, Button, SplitText } from '../ui/motion';
import { EventCover, categoryLabel } from '../ui/blocks';
import { applyPageMeta } from '../seo';

const EASE = [0.16, 1, 0.3, 1];

const Thumb = ({ file, onClick, index }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.button
      type="button"
      className="thumb"
      onClick={onClick}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: EASE, delay: (index % 8) * 0.03 }}
      aria-label={`Open photo ${index + 1}`}
    >
      {!loaded && <span className="thumb-shimmer" />}
      <img src={file.thumbnail} alt={file.name || ''} loading="lazy" onLoad={() => setLoaded(true)} className={loaded ? 'is-loaded' : ''} />
      {file.type === 'video' && <span className="thumb-badge">Video</span>}
    </motion.button>
  );
};

export default function EventDetail({ apiBase }) {
  const { eventId } = useParams();
  const [ev, setEv] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [files, setFiles] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(null); setEv(null); setFiles([]);
    (async () => {
      try {
        const res = await fetch(`${apiBase}/api/events/${eventId}`);
        if (!res.ok) throw new Error('Event not found');
        const json = await res.json();
        if (!cancelled) setEv(json.data);
      } catch (e) {
        if (!cancelled) setError(e.message === 'Event not found' ? e.message : 'Failed to load event details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [apiBase, eventId]);

  useEffect(() => {
    if (!ev) return;
    applyPageMeta({
      path: `/events/${eventId}`,
      title: `${ev.title} | Living Hope AG Oman`,
      description: ev.description?.slice(0, 160) || `${ev.title}, an event at Living Hope Assemblies of God, Oman.`,
    });
  }, [ev, eventId]);

  useEffect(() => {
    if (!ev?.gallery_folder_url) return undefined;
    let cancelled = false;
    setGalleryLoading(true);
    (async () => {
      try {
        const res = await fetch(`${apiBase}/api/events/${eventId}/gallery`);
        if (res.ok) {
          const json = await res.json();
          if (!cancelled) setFiles(json.data || []);
        }
      } catch (e) {
        console.error('Failed to fetch gallery files:', e);
      } finally {
        if (!cancelled) setGalleryLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [apiBase, ev, eventId]);

  if (loading) return <div className="page-pad container"><Loading label="Loading event" /></div>;
  if (error || !ev) {
    return (
      <div className="page-pad container">
        <Empty icon={Calendar} title="Event not found" body={error || 'The event you are looking for does not exist.'} action={<Button to="/events">Back to events</Button>} />
      </div>
    );
  }

  const isPast = !isUpcomingDay(ev.date);
  const hasGallery = ev.gallery_folder_url && extractDriveFolderId(ev.gallery_folder_url);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: ev.title, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch { /* dismissed */ }
  };

  return (
    <article className="event-detail">
      <div className="container page-pad">
        <Link to="/events" className="link-arrow back"><ArrowLeft size={16} /> All events</Link>

        <div className="ed-hero">
          <motion.div
            className="ed-cover"
            initial={{ opacity: 0, rotateY: -12, scale: 0.94 }}
            animate={{ opacity: 1, rotateY: 0, scale: 1 }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            <EventCover url={ev.image_url} title={ev.title} size={1400} />
          </motion.div>
          <div className="ed-info">
            <Reveal><Eyebrow>{categoryLabel(ev.category)}{isPast ? ' · Past event' : ''}</Eyebrow></Reveal>
            <h1 className="h-page ed-title"><SplitText text={ev.title} delay={0.1} stagger={0.015} /></h1>
            <Reveal delay={0.3}>
              <div className="ed-meta">
                <span><Calendar size={16} /> {formatDay(ev.date, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                {ev.time && <span><Clock size={16} /> {ev.time}</span>}
              </div>
            </Reveal>
            {ev.description && <Reveal delay={0.35}><p className="lead ed-desc">{ev.description}</p></Reveal>}
            {ev.registration_required && !isPast && (
              <Reveal delay={0.4}>
                <div className="callout">
                  <strong>Registration required</strong>
                  {ev.contact_info && <p>{ev.contact_info}</p>}
                </div>
              </Reveal>
            )}
            <Reveal delay={0.45} className="ed-actions">
              {!isPast && (
                <button type="button" className="btn btn-solid" onClick={() => downloadIcs(ev)}>
                  <span className="btn-label"><CalendarPlus size={16} /> Add to calendar</span>
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={share}>
                <span className="btn-label"><Share2 size={16} /> {copied ? 'Link copied' : 'Share'}</span>
              </button>
            </Reveal>
            {ev.contact_info && !isPast && !ev.registration_required && (
              <Reveal delay={0.5}><p className="ed-contact"><Phone size={14} /> {ev.contact_info}</p></Reveal>
            )}
          </div>
        </div>

        {hasGallery && (
          <section className="section-tight">
            <div className="ed-gallery-head">
              <h2 className="h-section"><ImageIcon className="inline mr-3" />Event gallery</h2>
              {files.length > 0 && <span className="muted">{files.length} items</span>}
            </div>
            {galleryLoading ? <Loading label="Loading photos" /> : files.length === 0 ? (
              <Empty
                icon={isPast ? ImageIcon : Clock}
                title={isPast ? 'Photos are being processed' : 'Check back after the event'}
                body={isPast ? 'Photos from this event will be available soon.' : 'Photos will be available once the event is completed.'}
              />
            ) : (
              <div className="thumb-grid">
                {files.map((f, i) => <Thumb key={f.id} file={f} index={i} onClick={() => setLightbox(i)} />)}
              </div>
            )}
          </section>
        )}
      </div>
      {lightbox !== null && files.length > 0 && (
        <GalleryLightbox files={files} initialIndex={lightbox} onClose={() => setLightbox(null)} />
      )}
    </article>
  );
}
