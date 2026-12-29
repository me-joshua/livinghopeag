const express = require('express');
const { db } = require('../database');
const { rateLimit } = require('../rateLimit');

const router = express.Router();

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

// ---------------------------------------------------------------------------
// Announcements, events, media, bible study, gallery
// ---------------------------------------------------------------------------
// Good answers are kept close to visitors by Vercel's network, so they do not wait for this
// server to wake up. After a minute the next visitor still gets the kept copy at once while a new
// one is fetched; the website sees its `Age` and asks again (frontend/src/site/lib/siteData.js).
// Errors are never kept. A `?t=` in the address skips the kept copy.
const shared = (res, seconds = 60) => res.set('Cache-Control', `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=86400`);

router.get('/announcements', handle('Failed to fetch announcements', async (req, res) => {
  const announcements = await db.getAllAnnouncements();
  ok(shared(res), announcements);
}));

router.get('/gallery', handle('Failed to fetch gallery images', async (req, res) => {
  const images = await db.getPublishedGalleryImages();
  ok(shared(res), images.map(({ id, caption, public_url, thumbnail_url, mime_type, created_at }) => ({
    id, caption, public_url, thumbnail_url, mime_type, created_at
  })));
}));

router.get('/events', handle('Failed to fetch events', async (req, res) => {
  const events = await db.getPublicEvents();
  ok(shared(res), events);
}));

router.get('/events/:id', handle('Failed to fetch event', async (req, res) => {
  const event = await db.getEventById(req.params.id);
  if (!event) return fail(res, 404, 'Event not found');
  return ok(shared(res), event);
}));

router.get('/media', handle('Failed to fetch media', async (req, res) => {
  const media = await db.getAllMedia();
  ok(shared(res), media);
}));

// The upcoming study, or the most recent one if none is scheduled.
router.get('/bible-study', handle('Failed to fetch bible study', async (req, res) => {
  const study = (await db.getUpcomingBibleStudy()) || (await db.getLatestBibleStudy());
  ok(shared(res), study);
}));

// ---------------------------------------------------------------------------
// Contact form
// ---------------------------------------------------------------------------
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: 'You have sent several messages recently. Please try again later or call us.'
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[\d\s()+.-]{0,30}$/;
const COUNTRY_CODE_RE = /^\+\d{1,4}$/;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

router.post('/contact', contactLimiter, handle('Failed to submit contact form', async (req, res) => {
  const body = req.body || {};

  // Hidden "website" field: real visitors never fill it, bots usually do. Pretend it worked.
  if (text(body.website)) return ok(res, { message: 'Contact form submitted successfully' }, 201);

  const fullname = text(body.fullname);
  const email = text(body.email);
  const phone = text(body.phone);
  const countrycode = text(body.countrycode) || '+968';
  const subject = text(body.subject) || 'other';
  const message = text(body.message);

  if (!fullname || !email || !message) return fail(res, 400, 'Full name, email, and message are required');
  if (fullname.length > 120) return fail(res, 400, 'Name is too long');
  if (email.length > 254 || !EMAIL_RE.test(email)) return fail(res, 400, 'Please enter a valid email address');
  if (!PHONE_RE.test(phone)) return fail(res, 400, 'Please enter a valid phone number');
  if (!COUNTRY_CODE_RE.test(countrycode)) return fail(res, 400, 'Invalid country code');
  if (subject.length > 60) return fail(res, 400, 'Subject is too long');
  if (message.length > 5000) return fail(res, 400, 'Message is too long (5,000 characters maximum)');

  await db.createContactForm({
    fullname,
    email,
    phone: phone || null,
    countrycode,
    subject,
    message,
    contact_permission: false
  });

  return ok(res, { message: 'Contact form submitted successfully' }, 201);
}));

// ---------------------------------------------------------------------------
// Event photo gallery (Google Drive folder)
// ---------------------------------------------------------------------------
const FOLDER_ID_RE = /^[\w-]{25,33}$/;
const extractFolderId = (url) => {
  if (!url) return null;
  if (FOLDER_ID_RE.test(url)) return url;
  return url.match(/\/folders\/([\w-]{25,33})/)?.[1] || null;
};

// Drive folders rarely change, so remember each listing for a few minutes. This keeps page
// views fast and protects the Drive API quota.
const GALLERY_TTL_MS = 5 * 60 * 1000;
const galleryCache = new Map(); // folderId -> { at, files }

const fetchDrivePage = async (folderId, apiKey, pageToken) => {
  const params = new URLSearchParams({
    q: `'${folderId}' in parents and trashed=false`,
    fields: 'nextPageToken,files(id,name,mimeType)',
    pageSize: '1000',
    key: apiKey
  });
  if (pageToken) params.set('pageToken', pageToken);

  const response = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || 'Failed to fetch gallery files');
  return data;
};

const toGalleryFile = (file) => {
  const isVideo = file.mimeType?.startsWith('video/');
  const full = `https://lh3.googleusercontent.com/d/${file.id}=w1920-h1080-rw`;
  return {
    id: file.id,
    name: file.name,
    type: isVideo ? 'video' : 'image',
    mimeType: file.mimeType,
    thumbnail: `https://drive.google.com/thumbnail?sz=w400&id=${file.id}`,
    url: full,
    fallbackUrl: `https://drive.google.com/uc?export=view&id=${file.id}`,
    previewUrl: isVideo ? `https://drive.google.com/file/d/${file.id}/preview` : full
  };
};

const loadFolderFiles = async (folderId, apiKey) => {
  const cached = galleryCache.get(folderId);
  if (cached && Date.now() - cached.at < GALLERY_TTL_MS) return cached.files;

  const all = [];
  let pageToken = null;
  do {
    const page = await fetchDrivePage(folderId, apiKey, pageToken);
    all.push(...(page.files || []));
    pageToken = page.nextPageToken || null;
  } while (pageToken);

  const files = all
    .filter((file) => file.mimeType?.startsWith('image/') || file.mimeType?.startsWith('video/'))
    .map(toGalleryFile);

  galleryCache.set(folderId, { at: Date.now(), files });
  return files;
};

const galleryLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });

router.get('/events/:id/gallery', galleryLimiter, handle('Failed to fetch event gallery', async (req, res) => {
  const event = await db.getEventById(req.params.id);
  if (!event) return fail(res, 404, 'Event not found');
  if (!event.gallery_folder_url) return ok(res, []);

  const folderId = extractFolderId(event.gallery_folder_url);
  if (!folderId) return fail(res, 400, 'Invalid Google Drive folder URL');

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) return fail(res, 500, 'Google Drive API key not configured');

  const files = await loadFolderFiles(folderId, apiKey);
  return ok(shared(res, 300), files);
}));

// Every photo from every event's Drive folder in one call (for the Gallery and About pages),
// newest event first. Each folder listing comes from the 5-minute cache above.
router.get('/event-photos', galleryLimiter, handle('Failed to fetch event photos', async (req, res) => {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) return ok(res, []);

  const events = (await db.getPublicEvents())
    .map((event) => ({ event, folderId: extractFolderId(event.gallery_folder_url) }))
    .filter((entry) => entry.folderId)
    .sort((a, b) => String(b.event.date).localeCompare(String(a.event.date)));

  const lists = await Promise.all(events.map(async ({ event, folderId }) => {
    try {
      const files = await loadFolderFiles(folderId, apiKey);
      return files
        .filter((file) => file.type === 'image')
        .map((file) => ({ ...file, eventId: event.id, eventTitle: event.title, eventDate: event.date }));
    } catch (error) {
      console.error(`Event photos: folder for "${event.title}" failed:`, error.message || error);
      return [];
    }
  }));

  const seen = new Set();
  const photos = lists.flat().filter((photo) => !seen.has(photo.id) && seen.add(photo.id));

  return ok(shared(res, 300), photos);
}));

module.exports = router;
