import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, Calendar, Clock, ImageIcon, Play, Video, Users, ArrowRight, Headphones, ExternalLink, Radio,
} from 'lucide-react';
import { EVENT_CATEGORY_OPTIONS, getIconComponent } from '../../constants';
import {
  GATHERINGS, isLiveNow, splitCountdown, formatOman, timeAgo, isNewAnnouncement, longDate, formatDay, daysUntil, omanInstant,
} from '../lib/time';
import { canEmbedVideo, getDirectLink, getEmbedUrl, getVideoThumbnail, eventImage } from '../lib/media';
import { Tilt } from './motion';

export const useNow = (ms = 1000) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
};

/** Image that swaps to a fallback URL, then to a placeholder, on error. */
export const SmartImg = ({ src, fallback, alt = '', className = '', placeholder = null, ...rest }) => {
  const [stage, setStage] = useState(0);
  useEffect(() => { setStage(0); }, [src]);
  const url = stage === 0 ? src : stage === 1 ? fallback : null;
  if (!url) return placeholder;
  return (
    <img
      src={url}
      alt={alt}
      className={className}
      loading="lazy"
      onError={() => setStage((s) => (s === 0 && fallback ? 1 : 2))}
      {...rest}
    />
  );
};

const Pad = ({ v, l }) => (
  <span className="cd-unit"><b>{String(v).padStart(2, '0')}</b><i>{l}</i></span>
);

/** Live countdown to the next weekly gathering (Friday service by default). */
export const NextGathering = ({ id = 'friday', compact = false }) => {
  const now = useNow(1000);
  const g = GATHERINGS.find((x) => x.id === id);
  const start = g.next(now);
  const live = isLiveNow(start, g.durationH, now);
  const c = splitCountdown(start - now);
  return (
    <div className={`next-gathering ${live ? 'is-live' : ''} ${compact ? 'is-compact' : ''}`}>
      <span className="ng-pulse" aria-hidden="true" />
      <div className="ng-meta">
        <span className="ng-label">{live ? 'Happening now' : 'Next gathering'}</span>
        <span className="ng-name">{g.short} · {formatOman(start, { weekday: 'short', month: 'short', day: 'numeric' })}, {formatOman(start, { hour: 'numeric', minute: '2-digit' })}</span>
      </div>
      {!live && (
        <div className="ng-count" aria-label={`Starts in ${c.d} days ${c.h} hours ${c.m} minutes`}>
          <Pad v={c.d} l="d" /><Pad v={c.h} l="h" /><Pad v={c.m} l="m" />{!compact && <Pad v={c.s} l="s" />}
        </div>
      )}
    </div>
  );
};

/* ------------------------------ Bible study ------------------------------- */
const parseTimings = (desc) => (desc ? desc.split('|').map((seg) => {
  const parts = seg.split(':');
  let location = 'Global';
  let time = seg.trim();
  if (parts.length > 1 && Number.isNaN(parseInt(parts[0].trim()[0], 10))) {
    location = parts[0].trim();
    time = parts.slice(1).join(':').trim();
  }
  let flag = 'globe';
  const l = location.toLowerCase();
  if (/\b(india|ist)\b/.test(l)) { location = 'India'; flag = 'in'; }
  else if (/\b(gulf|oman|gst)\b/.test(l)) { location = 'Oman'; flag = 'om'; }
  else if (/\b(london|uk|gmt)\b/.test(l)) { location = 'London'; flag = 'gb'; }
  else if (/\b(new york|usa|us|est|edt)\b/.test(l)) { location = 'New York'; flag = 'us'; }
  return { location, time, flag };
}) : []);

/** Start of a study as an absolute instant. Uses the Gulf-time entry (the study is held on Oman time). */
const studyStart = (study) => {
  const segments = (study.time_description || '').split('|');
  const gulf = segments.find((seg) => /\b(gulf|oman|gst)\b/i.test(seg)) || segments[0] || '';
  let h = 20; let m = 0; // default: 8:00 PM Oman time
  const match = gulf.match(/(\d{1,2})[:.](\d{2})\s*(am|pm)/i);
  if (match) {
    h = parseInt(match[1], 10); m = parseInt(match[2], 10);
    const mer = match[3].toLowerCase();
    if (mer === 'pm' && h !== 12) h += 12;
    if (mer === 'am' && h === 12) h = 0;
  }
  const [y, mo, d] = String(study.date).split('T')[0].split('-').map(Number);
  return omanInstant(y, mo - 1, d, h, m);
};

/** True when a study falls within the 0 to 6 day window the home page promotes. */
export const studyIsUpcoming = (study) => {
  if (!study?.date) return false;
  const days = daysUntil(study.date);
  return days >= 0 && days <= 6;
};

export const BibleStudyCard = ({ study }) => {
  const now = useNow(1000);
  const timings = useMemo(() => parseTimings(study?.time_description), [study]);
  if (!studyIsUpcoming(study)) return null;
  const start = studyStart(study);
  const secs = Math.floor((start - now) / 1000);
  const live = (secs <= 900 && secs > 0) || (secs <= 0 && secs > -7200);
  const ended = secs <= -7200;
  const c = splitCountdown(secs * 1000);

  return (
    <Tilt className="study glass" max={4}>
      <div className="study-orb" aria-hidden="true" />
      <div className="study-main">
        <div className="study-tags">
          <span className="chip chip-gold"><BookOpen size={14} /> Online Bible Study</span>
          <span className="chip"><Calendar size={14} /> {formatDay(study.date, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
          {live && <span className="chip chip-live"><Radio size={14} /> Live</span>}
        </div>
        <h3 className="study-title">{study.topic}</h3>
        {study.topic_alternate && <p className="study-alt serif-accent">{study.topic_alternate}</p>}
        {study.leader && <p className="study-leader"><Users size={14} /> Led by <strong>{study.leader}</strong></p>}
      </div>
      <div className="study-side">
        {timings.length > 0 && (
          <ul className="study-times">
            {timings.map((t, i) => (
              <li key={i}>
                <span>
                  {t.flag === 'globe' ? '🌍' : <img src={`https://flagcdn.com/24x18/${t.flag}.png`} width="20" height="15" alt="" />}
                  {t.location}
                </span>
                <b>{t.time}</b>
              </li>
            ))}
          </ul>
        )}
        {study.meet_link && (
          live ? (
            <a href={study.meet_link} target="_blank" rel="noopener noreferrer" className="btn btn-solid w-full justify-center">
              <span className="btn-label"><Video size={16} /> Join live now</span>
            </a>
          ) : (
            <div className="study-wait">
              {ended ? <span>This study has concluded</span> : (
                <>
                  <span className="ng-label">Link opens 15 min before</span>
                  <div className="ng-count">
                    {c.d > 0 && <Pad v={c.d} l="d" />}<Pad v={c.h} l="h" /><Pad v={c.m} l="m" /><Pad v={c.s} l="s" />
                  </div>
                </>
              )}
            </div>
          )
        )}
        {live && study.meet_code && <p className="study-code">Meeting code <b>{study.meet_code}</b></p>}
      </div>
    </Tilt>
  );
};

/* ------------------------------ Announcements ----------------------------- */
export const AnnouncementCard = ({ a, onPoster, index = 0 }) => {
  const { component: Icon } = getIconComponent(a.icon);
  return (
    <motion.article
      className="ann glass"
      initial={{ opacity: 0, y: 50, rotateX: 12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: (index % 3) * 0.08 }}
    >
      {a.poster_thumbnail_url && (
        <button type="button" className="ann-poster" onClick={() => onPoster(a.poster_url, a.title, a.poster_thumbnail_url)} aria-label={`View poster for ${a.title}`}>
          <img src={a.poster_thumbnail_url} alt="" loading="lazy" />
          <span><ImageIcon size={14} /> View poster</span>
        </button>
      )}
      <div className="ann-body">
        <div className="ann-top">
          <span className="ann-icon"><Icon size={18} /></span>
          <time className="ann-date">{longDate(a.date)}</time>
          {isNewAnnouncement(a.date) && <span className="chip chip-live">New</span>}
        </div>
        <h3 className="ann-title">{a.title}</h3>
        {a.event_date && <p className="ann-when"><Calendar size={14} /> {longDate(a.event_date)}</p>}
        <p className="ann-text">{a.content}</p>
        {(a.poster_url || a.event_id) && (
          <div className="ann-actions">
            {a.poster_url && !a.poster_thumbnail_url && (
              <button type="button" className="link-arrow" onClick={() => onPoster(a.poster_url, a.title, a.poster_thumbnail_url)}>View poster <ImageIcon size={14} /></button>
            )}
            {a.event_id && <Link to={`/events/${a.event_id}`} className="link-arrow">Event details <ArrowRight size={14} /></Link>}
          </div>
        )}
      </div>
    </motion.article>
  );
};

/* ---------------------------------- Media --------------------------------- */
/** Click-to-load video: shows a poster frame until the visitor presses play (keeps pages fast). */
export const VideoFacade = ({ url, title }) => {
  const [playing, setPlaying] = useState(false);
  const thumb = getVideoThumbnail(url);
  if (!canEmbedVideo(url)) {
    return (
      <a href={getDirectLink(url)} target="_blank" rel="noopener noreferrer" className="facade">
        <span className="facade-play"><ExternalLink /></span>
        <span className="facade-hint">Watch video</span>
      </a>
    );
  }
  if (playing) {
    return (
      <iframe
        className="facade-frame"
        src={getEmbedUrl(url, true)}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" className="facade" onClick={() => setPlaying(true)} aria-label={`Play ${title}`}>
      {thumb && <SmartImg src={thumb} alt="" className="facade-img" />}
      <span className="facade-play"><Play fill="currentColor" /></span>
    </button>
  );
};

export const MediaCard = ({ m, featured = false }) => {
  const isVideo = !!m.video_url;
  return (
    <article className={`media-card glass ${featured ? 'is-featured' : ''}`}>
      <div className="media-visual">
        {isVideo ? <VideoFacade url={m.video_url} title={m.title} /> : (
          <div className="media-audio-art"><Headphones /><span>Audio message</span></div>
        )}
      </div>
      <div className="media-body">
        <div className="media-meta">
          <span className={`chip ${isVideo ? 'chip-gold' : ''}`}>{isVideo ? <Video size={13} /> : <Headphones size={13} />} {isVideo ? 'Video' : 'Audio'}</span>
          {m.series && <span className="chip">{m.series}</span>}
          <span className="media-time">{timeAgo(m.date)}{m.duration ? ` · ${m.duration}` : ''}</span>
        </div>
        <h3 className="media-title">{m.title}</h3>
        {m.name && <p className="media-speaker">{m.name}</p>}
        {m.scripture && <p className="media-scripture serif-accent">{m.scripture}</p>}
        {m.description && <p className="media-desc">{m.description}</p>}
        {m.audio_url && (
          <audio controls preload="none" className="media-audio">
            <source src={m.audio_url} type="audio/mpeg" />
          </audio>
        )}
      </div>
    </article>
  );
};

/* --------------------------------- Events --------------------------------- */
export const categoryLabel = (c) => EVENT_CATEGORY_OPTIONS.find((x) => x.value === c)?.label || c || 'Event';

export const EventCover = ({ url, title, size = 1000, className = '' }) => {
  const { src, fallback } = eventImage(url, size);
  const placeholder = (
    <div className={`event-cover-ph ${className}`}><Calendar /></div>
  );
  if (!url) return placeholder;
  return <SmartImg src={src} fallback={fallback} alt={title} className={className} placeholder={placeholder} />;
};

export const EventRow = ({ e, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: index * 0.05 }}
    >
      <Link to={`/events/${e.id}`} className="event-row glass">
        <div className="event-date">
          <span className="event-day">{formatDay(e.date, { day: '2-digit' })}</span>
          <span className="event-mon">{formatDay(e.date, { month: 'short' })}</span>
          <span className="event-dow">{formatDay(e.date, { weekday: 'short' })}</span>
        </div>
        <div className="event-info">
          <div className="event-tags">
            <span className="chip chip-gold">{categoryLabel(e.category)}</span>
            {e.time && <span className="chip"><Clock size={13} /> {e.time}</span>}
            {e.registration_required && <span className="chip chip-live">Registration required</span>}
          </div>
          <h3 className="event-title">{e.title}</h3>
          {e.description && <p className="event-desc">{e.description}</p>}
        </div>
        <div className="event-thumb"><EventCover url={e.image_url} title={e.title} size={700} /></div>
        <span className="event-go"><ArrowRight /></span>
      </Link>
    </motion.div>
  );
};

export const PastEventCard = ({ e }) => (
  <Tilt as="div" className="past-card" max={8}>
    <Link to={`/events/${e.id}`} className="past-link">
      <EventCover url={e.image_url} title={e.title} size={700} className="past-img" />
      <div className="past-shade" />
      <div className="past-body">
        <span className="past-date">{longDate(e.date)}</span>
        <h4>{e.title}</h4>
        <span className="link-arrow">Photos &amp; recap <ArrowRight size={14} /></span>
      </div>
    </Link>
  </Tilt>
);
