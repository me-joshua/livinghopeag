const express = require('express');
const { db, verifyPassword } = require('../database');
const { createAccessToken, requireAuth } = require('../auth');
const { rateLimit } = require('../rateLimit');
const { validateUpload, createUploadIntent, deleteAssetQuietly } = require('../storage');

const router = express.Router();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data });
const fail = (res, status, error) => res.status(status).json({ success: false, error });

/** Wraps an async handler: unexpected errors are logged and answered with a 500. */
const handle = (errorMessage, handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (error) {
    console.error(`${errorMessage}:`, error);
    fail(res, 500, errorMessage);
  }
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}/;
const isDate = (value) => typeof value === 'string' && DATE_RE.test(value);
const blankToNull = (value) => (value === '' ? null : value);

/** Keeps only the listed keys that were actually sent (undefined is dropped, null/'' are real values). */
const pick = (body, keys, { nullable = [] } = {}) => {
  const out = {};
  for (const key of keys) {
    if (body[key] === undefined) continue;
    out[key] = nullable.includes(key) ? blankToNull(body[key]) : body[key];
  }
  return out;
};

const notFound = (res, what) => fail(res, 404, `${what} not found`);

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please try again in a few minutes.'
});

router.post('/login', loginLimiter, handle('Login failed', async (req, res) => {
  const { username, password } = req.body || {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return fail(res, 400, 'Username and password are required');
  }

  const user = await db.getAdminUserByUsername(username);
  // Always run the password check (even for unknown users) and give one generic answer,
  // so response time and wording never reveal whether an account exists or is disabled.
  const passwordValid = await verifyPassword(password, user?.password_hash);

  if (!user || !passwordValid || !user.is_active) {
    return fail(res, 401, 'Invalid credentials');
  }

  await db.updateAdminLastLogin(user.id);

  const token = createAccessToken({ userId: user.id, username: user.username });

  return ok(res, {
    access_token: token,
    token_type: 'bearer',
    user: { id: user.id, username: user.username, email: user.email }
  });
}));

// Everything below requires a valid admin token.
router.use(requireAuth);

// ---------------------------------------------------------------------------
// YouTube metadata (admin form helper)
// ---------------------------------------------------------------------------
const formatDuration = (totalSeconds) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  const mm = hours > 0 ? String(minutes).padStart(2, '0') : String(minutes);
  return `${hours > 0 ? `${hours}:` : ''}${mm}:${String(seconds).padStart(2, '0')}`;
};

/** Rejects if the promise has not settled in time, so the fallback can still answer before the function times out. */
const withTimeout = (promise, ms) => {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Timed out')), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

/** Title from YouTube's official oEmbed endpoint. It has no date or duration, but it is dependable. */
const fetchOEmbed = async (videoUrl) => {
  const response = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(videoUrl)}`, {
    signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) throw new Error(`oEmbed answered ${response.status}`);
  return response.json();
};

router.post('/extract-youtube', handle('Failed to extract video metadata', async (req, res) => {
  const { url } = req.body || {};
  if (!url) return fail(res, 400, 'URL is required');

  const ytdl = require('@distube/ytdl-core'); // big, and only needed here: loading it with the server slows every wake-up
  let videoId;
  try {
    videoId = ytdl.getVideoID(String(url));
  } catch {
    return fail(res, 400, 'Invalid YouTube URL');
  }

  // The full lookup breaks whenever YouTube changes or blocks the server, so ask oEmbed at the same time.
  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const [full, basic] = await Promise.allSettled([
    withTimeout(ytdl.getBasicInfo(videoUrl), 7000),
    fetchOEmbed(videoUrl)
  ]);
  if (full.status === 'rejected') console.warn('Full YouTube lookup failed:', full.reason?.message);

  const details = full.value?.videoDetails || {};
  const title = (details.title || basic.value?.title || '').trim();
  if (!title) return fail(res, 404, 'Could not read that video. It may be private or removed. Please fill in the details manually.');

  const published = details.publishDate || details.uploadDate;
  const parsed = published ? new Date(published) : null;

  return ok(res, {
    title,
    description: (details.description || '').split('\n')[0].trim(),
    date: parsed && !Number.isNaN(parsed.getTime()) ? parsed.toISOString().split('T')[0] : '',
    duration: Number(details.lengthSeconds) > 0 ? formatDuration(Number(details.lengthSeconds)) : ''
  });
}));

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------
router.get('/gallery', handle('Failed to fetch gallery images', async (req, res) => {
  const images = await db.getAllGalleryImages();
  ok(res, images.map(({ id, caption, public_url, thumbnail_url, mime_type, created_at, is_published }) => ({
    id, caption, public_url, thumbnail_url, mime_type, created_at, is_published
  })));
}));

router.post('/gallery/upload-intent', handle('Failed to create upload intent', async (req, res) => {
  const problem = validateUpload(req.body || {});
  if (problem) return fail(res, 400, problem);
  ok(res, await createUploadIntent(req.body.filename, 'gallery'));
}));

router.post('/gallery/confirm', handle('Failed to confirm gallery upload', async (req, res) => {
  const { caption, public_url, thumbnail_url, provider, provider_key, mime_type, size_bytes, is_published } = req.body || {};

  if (!public_url || !provider) return fail(res, 400, 'public_url and provider are required');

  const image = await db.createGalleryImage({
    caption: caption || null,
    public_url,
    thumbnail_url: thumbnail_url || null,
    provider,
    provider_key: provider_key || null,
    mime_type: mime_type || null,
    size_bytes: size_bytes || null,
    created_by: req.user?.id || null,
    is_published: typeof is_published === 'boolean' ? is_published : true
  });

  ok(res, image, 201);
}));

router.put('/gallery/:id/caption', handle('Failed to update gallery caption', async (req, res) => {
  const { caption } = req.body || {};
  if (typeof caption !== 'string') return fail(res, 400, 'Caption must be text');

  // An empty caption is allowed: it clears the caption.
  const trimmed = caption.trim();
  const updated = await db.updateGalleryImageCaption(req.params.id, trimmed || null);
  if (!updated) return notFound(res, 'Gallery image');

  ok(res, { id: req.params.id, caption: trimmed });
}));

router.delete('/gallery/:id', handle('Failed to delete gallery image', async (req, res) => {
  const image = await db.getGalleryImageById(req.params.id);
  if (!image) return notFound(res, 'Gallery image');

  // Remove the database row first so the public gallery never points at a missing file;
  // a storage failure then only leaves an unreferenced file behind (logged for clean-up).
  await db.deleteGalleryImage(req.params.id);
  await deleteAssetQuietly(image.provider, image.provider_key);

  ok(res, { message: 'Gallery image deleted successfully' });
}));

// ---------------------------------------------------------------------------
// Contact messages
// ---------------------------------------------------------------------------
router.get('/contact-forms', handle('Failed to fetch contact forms', async (req, res) => {
  ok(res, await db.getAllContactForms());
}));

router.patch('/contact-forms/:id/read', handle('Failed to mark message as read', async (req, res) => {
  if (!(await db.markContactFormAsRead(req.params.id))) return notFound(res, 'Message');
  ok(res, { message: 'Message marked as read' });
}));

router.delete(['/contact-forms/:id', '/contact-messages/:id'], handle('Failed to delete contact message', async (req, res) => {
  if (!(await db.deleteContactForm(req.params.id))) return notFound(res, 'Message');
  ok(res, { message: 'Contact message deleted successfully' });
}));

// ---------------------------------------------------------------------------
// Announcements
// ---------------------------------------------------------------------------
const ANNOUNCEMENT_FIELDS = [
  'title', 'content', 'date', 'icon', 'event_date', 'event_id',
  'poster_url', 'poster_thumbnail_url', 'poster_provider', 'poster_provider_key'
];
const ANNOUNCEMENT_NULLABLE = ['event_date', 'event_id', 'poster_url', 'poster_thumbnail_url', 'poster_provider', 'poster_provider_key'];

router.get('/announcements', handle('Failed to fetch announcements', async (req, res) => {
  ok(res, await db.getAllAnnouncements());
}));

router.post('/announcements/upload-intent', handle('Failed to create upload intent', async (req, res) => {
  const problem = validateUpload(req.body || {});
  if (problem) return fail(res, 400, problem);
  ok(res, await createUploadIntent(req.body.filename, 'announcements'));
}));

router.post('/announcements', handle('Failed to create announcement', async (req, res) => {
  const fields = pick(req.body || {}, ANNOUNCEMENT_FIELDS, { nullable: ANNOUNCEMENT_NULLABLE });
  if (!fields.title || !fields.content) return fail(res, 400, 'Title and content are required');

  const announcement = await db.createAnnouncement({
    event_date: null,
    event_id: null,
    poster_url: null,
    poster_thumbnail_url: null,
    poster_provider: null,
    poster_provider_key: null,
    ...fields,
    date: fields.date || new Date().toISOString().split('T')[0],
    icon: fields.icon || 'Megaphone'
  });

  ok(res, announcement, 201);
}));

router.put('/announcements/:id', handle('Failed to update announcement', async (req, res) => {
  const existing = await db.getAnnouncementById(req.params.id);
  if (!existing) return notFound(res, 'Announcement');

  const fields = pick(req.body || {}, ANNOUNCEMENT_FIELDS, { nullable: ANNOUNCEMENT_NULLABLE });
  if ('title' in fields && !fields.title) return fail(res, 400, 'Title cannot be empty');
  if ('content' in fields && !fields.content) return fail(res, 400, 'Content cannot be empty');

  const announcement = await db.updateAnnouncement(req.params.id, fields);
  if (!announcement) return notFound(res, 'Announcement');

  // The poster was replaced or removed: the old file is no longer referenced.
  if (existing.poster_provider_key && existing.poster_provider_key !== announcement.poster_provider_key) {
    await deleteAssetQuietly(existing.poster_provider, existing.poster_provider_key);
  }

  ok(res, announcement);
}));

router.delete('/announcements/:id', handle('Failed to delete announcement', async (req, res) => {
  const existing = await db.getAnnouncementById(req.params.id);
  if (!existing) return notFound(res, 'Announcement');

  await db.deleteAnnouncement(req.params.id);
  await deleteAssetQuietly(existing.poster_provider, existing.poster_provider_key);

  ok(res, { message: 'Announcement deleted successfully' });
}));

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
const EVENT_FIELDS = [
  'title', 'description', 'date', 'time', 'category',
  'registration_required', 'contact_info', 'gallery_folder_url', 'image_url'
];
const EVENT_NULLABLE = ['category', 'contact_info', 'gallery_folder_url', 'image_url'];

router.get('/events', handle('Failed to fetch events', async (req, res) => {
  ok(res, await db.getAllEvents());
}));

router.post('/events', handle('Failed to create event', async (req, res) => {
  const fields = pick(req.body || {}, EVENT_FIELDS, { nullable: EVENT_NULLABLE });
  if (!fields.title || !fields.description || !fields.date || !fields.time) {
    return fail(res, 400, 'Title, description, date, and time are required');
  }
  if (!isDate(fields.date)) return fail(res, 400, 'Date must be in YYYY-MM-DD format');

  const event = await db.createEvent({
    category: null,
    contact_info: null,
    gallery_folder_url: null,
    image_url: null,
    ...fields,
    registration_required: Boolean(fields.registration_required)
  });

  ok(res, event, 201);
}));

router.put('/events/:id', handle('Failed to update event', async (req, res) => {
  const fields = pick(req.body || {}, EVENT_FIELDS, { nullable: EVENT_NULLABLE });
  if ('date' in fields && !isDate(fields.date)) return fail(res, 400, 'Date must be in YYYY-MM-DD format');
  if ('registration_required' in fields) fields.registration_required = Boolean(fields.registration_required);

  const event = await db.updateEvent(req.params.id, fields);
  if (!event) return notFound(res, 'Event');

  ok(res, event);
}));

router.delete('/events/:id', handle('Failed to delete event', async (req, res) => {
  if (!(await db.deleteEvent(req.params.id))) return notFound(res, 'Event');
  ok(res, { message: 'Event deleted successfully' });
}));

// ---------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------
const MEDIA_FIELDS = ['title', 'name', 'date', 'description', 'video_url', 'audio_url', 'scripture', 'series', 'duration'];
const MEDIA_NULLABLE = ['video_url', 'audio_url', 'scripture', 'series', 'duration'];

router.get('/media', handle('Failed to fetch media', async (req, res) => {
  ok(res, await db.getAllMedia());
}));

router.post('/media', handle('Failed to create media', async (req, res) => {
  const fields = pick(req.body || {}, MEDIA_FIELDS, { nullable: MEDIA_NULLABLE });
  if (!fields.title || !fields.name || !fields.date) return fail(res, 400, 'Title, name, and date are required');

  const media = await db.createMedia({
    video_url: null,
    audio_url: null,
    scripture: null,
    series: null,
    duration: null,
    ...fields,
    description: fields.description || ''
  });

  ok(res, media, 201);
}));

router.put('/media/:id', handle('Failed to update media', async (req, res) => {
  const fields = pick(req.body || {}, MEDIA_FIELDS, { nullable: MEDIA_NULLABLE });
  const media = await db.updateMedia(req.params.id, fields);
  if (!media) return notFound(res, 'Media');
  ok(res, media);
}));

router.delete('/media/:id', handle('Failed to delete media', async (req, res) => {
  if (!(await db.deleteMedia(req.params.id))) return notFound(res, 'Media');
  ok(res, { message: 'Media deleted successfully' });
}));

// ---------------------------------------------------------------------------
// Bible studies (API names: topic / topic_alternate; columns: topic_english / topic_malayalam)
// ---------------------------------------------------------------------------
const toStudyRow = (body) => {
  const row = {
    date: body.date,
    topic_english: body.topic,
    topic_malayalam: body.topic_alternate,
    leader: body.leader,
    meet_link: body.meet_link,
    meet_code: body.meet_code,
    time_description: body.time_description
  };
  for (const key of ['topic_malayalam', 'meet_link', 'meet_code', 'time_description']) {
    if (row[key] !== undefined) row[key] = blankToNull(row[key]);
  }
  return row;
};

router.get('/bible-studies', handle('Failed to fetch bible studies', async (req, res) => {
  ok(res, await db.getAllBibleStudies());
}));

router.post('/bible-studies', handle('Failed to create bible study', async (req, res) => {
  const { date, topic, leader } = req.body || {};
  if (!date || !topic || !leader) return fail(res, 400, 'Date, topic, and leader are required');
  if (!isDate(date)) return fail(res, 400, 'Date must be in YYYY-MM-DD format');

  const row = toStudyRow(req.body);
  ok(res, await db.createBibleStudy({
    topic_malayalam: null, meet_link: null, meet_code: null, time_description: null,
    ...Object.fromEntries(Object.entries(row).filter(([, v]) => v !== undefined))
  }), 201);
}));

router.put('/bible-studies/:id', handle('Failed to update bible study', async (req, res) => {
  const row = toStudyRow(req.body || {});
  if (row.date !== undefined && !isDate(row.date)) return fail(res, 400, 'Date must be in YYYY-MM-DD format');

  const study = await db.updateBibleStudy(req.params.id, row);
  if (!study) return notFound(res, 'Bible study');
  ok(res, study);
}));

router.delete('/bible-studies/:id', handle('Failed to delete bible study', async (req, res) => {
  if (!(await db.deleteBibleStudy(req.params.id))) return notFound(res, 'Bible study');
  ok(res, { message: 'Bible study deleted successfully' });
}));

module.exports = router;
