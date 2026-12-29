import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CalendarPlus, Clock, ImageIcon, Phone, Share2 } from 'lucide-react';
import GalleryLightbox from '../../components/GalleryLightbox';
import { extractDriveFolderId } from '../lib/drive';
import { getPublic } from '../lib/siteData';
import { downloadIcs, formatDay, isUpcomingDay } from '../lib/time';
import { Eyebrow, Reveal, Loading, Empty, Button, SplitText } from '../ui/motion';
import { EventCover, categoryLabel } from '../ui/blocks';
import { applyPageMeta } from '../seo';

const Thumb = ({ file, onClick, index }) => (
  <button type="button" className="thumb" onClick={onClick} aria-label={`Open photo ${index + 1}`}>
    <img src={file.thumbnail} alt={file.name || ''} loading="lazy" decoding="async" onLoad={(e) => { e.currentTarget.dataset.loaded = ''; }} />
    {file.type === 'video' && <span className="thumb-badge">Video</span>}
  </button>
);

const NOT_FOUND = 'Event not found';

export default function EventDetail({ events }) {
  const { eventId } = useParams();
  const [found, setFound] = useState(null); // { id, event } or { id, error }
  const [files, setFiles] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState(false);

  // Coming from the events list, the details are already here: show them at once while the latest load.
  const answer = found?.id === eventId ? found : null;
  const error = answer?.error;
  const ev = answer?.event || (error !== NOT_FOUND && events.find((e) => String(e.id) === eventId)) || null;
  const loading = !ev && !error;

  useEffect(() => {
    let cancelled = false;
    getPublic(`/api/events/${eventId}`).then(
      ({ data }) => { if (!cancelled) setFound({ id: eventId, event: data }); },
      (e) => { if (!cancelled) setFound({ id: eventId, error: e.status === 404 ? NOT_FOUND : 'Failed to load event details' }); },
    );
    return () => { cancelled = true; };
  }, [eventId]);

  useEffect(() => {
    if (!ev) return;
    applyPageMeta({
      path: `/events/${eventId}`,
      title: `${ev.title} | Living Hope AG Oman`,
      description: ev.description?.slice(0, 160) || `${ev.title}, an event at Living Hope Assemblies of God, Oman.`,
    });
  }, [ev, eventId]);

  const album = ev?.gallery_folder_url;
  useEffect(() => {
    setFiles([]);
    if (!album) return undefined;
    let cancelled = false;
    setGalleryLoading(true);
    getPublic(`/api/events/${eventId}/gallery`)
      .then(({ data }) => { if (!cancelled) setFiles(data || []); })
      .catch((e) => console.error('Failed to fetch gallery files:', e))
      .finally(() => { if (!cancelled) setGalleryLoading(false); });
    return () => { cancelled = true; };
  }, [album, eventId]);

  if (loading) return <div className="page-pad container"><Loading label="Loading event" /></div>;
  if (!ev) {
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
          <Reveal className="ed-cover">
            <EventCover url={ev.image_url} title={ev.title} size={1400} loading="eager" />
          </Reveal>
          <div className="ed-info">
            <Reveal><Eyebrow>{categoryLabel(ev.category)}{isPast ? ' · Past event' : ''}</Eyebrow></Reveal>
            <h1 className="h-page ed-title"><SplitText text={ev.title} stagger={0.01} /></h1>
            <Reveal delay={0.1}>
              <div className="ed-meta">
                <span><Calendar size={16} /> {formatDay(ev.date, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                {ev.time && <span><Clock size={16} /> {ev.time}</span>}
              </div>
            </Reveal>
            {ev.description && <Reveal delay={0.14}><p className="lead ed-desc">{ev.description}</p></Reveal>}
            {ev.registration_required && !isPast && (
              <Reveal delay={0.17}>
                <div className="callout">
                  <strong>Registration required</strong>
                  {ev.contact_info && <p>{ev.contact_info}</p>}
                </div>
              </Reveal>
            )}
            <Reveal delay={0.2} className="ed-actions">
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
              <Reveal delay={0.2}><p className="ed-contact"><Phone size={14} /> {ev.contact_info}</p></Reveal>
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
