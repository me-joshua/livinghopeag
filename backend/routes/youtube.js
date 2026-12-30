// Calls from YouTube's hub and from Vercel's daily timer (see vercel.json). The work is in ../youtube.js.
// Everything here is off while CRON_SECRET is unset.

const crypto = require('crypto');
const express = require('express');
const { TOPIC, parseFeed, syncChannel, subscribe, hubSecret } = require('../youtube');

const router = express.Router();

const same = (given, expected) => {
  const a = Buffer.from(String(given || ''));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

router.use((req, res, next) => (
  process.env.CRON_SECRET ? next() : res.status(404).json({ success: false, error: 'Endpoint not found' })
));

// The hub checks that we really asked for its messages by having us repeat a code.
router.get('/hub', (req, res) => {
  const wanted = req.query['hub.mode'] === 'subscribe' && req.query['hub.topic'] === TOPIC;
  if (!wanted) return res.sendStatus(404);
  return res.type('text/plain').send(String(req.query['hub.challenge'] || ''));
});

router.post('/hub', express.raw({ type: () => true, limit: '100kb' }), async (req, res) => {
  const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  const signature = `sha1=${crypto.createHmac('sha1', hubSecret()).update(body).digest('hex')}`;
  if (!same(req.get('X-Hub-Signature'), signature)) return res.sendStatus(401);
  const videos = parseFeed(body.toString('utf8'));
  if (!videos.length) return res.sendStatus(204); // a video was removed
  try {
    await syncChannel(videos);
    return res.sendStatus(204);
  } catch (error) {
    console.error('Adding a new YouTube video failed:', error);
    return res.sendStatus(500); // the hub will try again
  }
});

// Once a day: add anything missed and keep the hub calling.
router.get('/daily', async (req, res) => {
  if (!same(req.get('Authorization'), `Bearer ${process.env.CRON_SECRET}`)) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || req.get('host');
  const [sync, hub] = await Promise.allSettled([syncChannel(), subscribe(`https://${host}/api/youtube/hub`)]);
  [sync, hub].filter((r) => r.status === 'rejected').forEach((r) => console.error('Daily YouTube check:', r.reason));
  const good = sync.status === 'fulfilled' && hub.status === 'fulfilled';
  return res.status(good ? 200 : 500).json({
    success: good,
    data: {
      added: sync.value?.added.map(({ title, name }) => ({ title, name })) ?? null,
      waiting: sync.value?.waiting ?? null,
      filled: sync.value?.filled ?? null,
      hub: hub.status === 'fulfilled' ? 'asked' : 'failed'
    }
  });
});

module.exports = router;
