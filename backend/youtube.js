// Puts new videos from the church's YouTube channel on the Media page.
//
// YouTube tells us about a new video through its hub (routes/youtube.js), and a daily check catches
// anything missed. The speaker is copied from the title exactly as written and never guessed: when
// the title names nobody, the video goes up without a speaker and the Telegram bot asks who it was.

const crypto = require('crypto');
const { db } = require('./database');
const { tellAdmins } = require('./telegramApi');

const CHANNEL_ID = 'UC38Cmr16sJw1vYEhjs65Xxw'; // youtube.com/@LivingHopeAGOman
const TOPIC = `https://www.youtube.com/xml/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`;
const HUB = 'https://pubsubhubbub.appspot.com/subscribe';
const OMAN_MS = 4 * 3600 * 1000;
const FILL_BLANKS_MS = 7 * 24 * 3600 * 1000;

const VIDEO_ID = /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|live\/|embed\/|v\/))([\w-]{11})(?![\w-])/;
const videoIdOf = (text) => String(text || '').match(VIDEO_ID)?.[1] || null;
const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

// ---------------------------------------------------------------------------
// Reading what YouTube sends
// ---------------------------------------------------------------------------
const ENTITIES = { lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' };
const decode = (text) => text.replace(/&(?:#(\d+)|#x([\da-f]+)|(lt|gt|quot|apos|amp));/gi, (_, dec, hex, name) => (
  name ? ENTITIES[name.toLowerCase()] : String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16))
));

/** Videos in a YouTube feed or hub message, as { id, title, published, description }. */
function parseFeed(xml) {
  return [...String(xml).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
    const tag = (name) => {
      const found = entry.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
      return found ? decode(found[1]).trim() : undefined;
    };
    return {
      id: tag('yt:videoId'), channel: tag('yt:channelId'), title: tag('title'), published: tag('published'), description: tag('media:description')
    };
  }).filter((v) => /^[\w-]{11}$/.test(v.id || '') && v.channel === CHANNEL_ID && v.title && !Number.isNaN(Date.parse(v.published)));
}

const HONORIFIC = '(?:Pr|Ps|Pastor|Rev|Reverend|Dr|Prof|Bro|Br|Brother|Sis|Sr|Sister|Evg|Evang|Evangelist|Apostle|Bishop|Mr|Mrs|Ms)';
const WITH_HONORIFIC = new RegExp(`^${HONORIFIC}\\b\\.?\\s*\\p{L}`, 'iu');
// "Pastor Appreciation Sunday" starts like a name but is not one.
const NOT_A_NAME = /[\d?!:#"]|\b(?:day|days|sunday|monday|tuesday|wednesday|thursday|friday|saturday|week|month|year|service|sermon|message|worship|prayer|meeting|appreciation|anniversary|celebration|malayalam|english|hindi|tamil|live|short|highlights|psalms?|part|episode|church|god|jesus|christ|christmas|easter)\b/i;
const looksLikeName = (text) => {
  const words = text.split(/\s+/);
  return words.length >= 2 && words.length <= 8 && !NOT_A_NAME.test(text) && words.every((w) => /^(?:\p{Lu}|&$|and$)/u.test(w));
};

/**
 * Splits "Title | Pr. Name" into { title, speaker, maybe }.
 * `speaker` is only set for a part that starts with Pr., Rev., Bro. and so on, or that is exactly a name
 * already used for the channel's videos. `maybe` is an untitled ending that could be a name: offered as an answer, never assumed.
 */
function readTitle(raw, knownNames = []) {
  const parts = raw.split(/\s*[|｜]\s*/).map((p) => p.trim()).filter(Boolean);
  const names = parts.slice(1).filter((p) => knownNames.includes(p) || (WITH_HONORIFIC.test(p) && looksLikeName(p)));
  if (names.length === 1) return { title: parts.filter((p) => p !== names[0]).join(' | '), speaker: names[0], maybe: null };
  const last = parts.length > 1 ? parts[parts.length - 1] : '';
  return { title: parts.join(' | '), speaker: '', maybe: names.length === 0 && looksLikeName(last) ? last : null };
}

/** The description without the chapter list, social links and hashtags YouTube descriptions end with. */
function cleanDescription(text = '') {
  const lines = text.replace(/\r/g, '').split('\n');
  const end = lines.findIndex((line) => /^\s*(?:chapters\b|timestamps\b|(?:youtube|instagram|facebook|whatsapp|website)\s*:|0?0:00\b|#\p{L})/iu.test(line));
  return (end === -1 ? lines : lines.slice(0, end)).join('\n').trim();
}

const BOOKS = 'Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|[12] ?Samuel|[12] ?Kings|[12] ?Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs|Ecclesiastes|Song of (?:Songs|Solomon)|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|(?:[123] ?)?John|Acts|Romans|[12] ?Corinthians|Galatians|Ephesians|Philippians|Colossians|[12] ?Thessalonians|[12] ?Timothy|Titus|Philemon|Hebrews|James|[12] ?Peter|Jude|Revelation';
const VERSE = new RegExp(`\\b(?:${BOOKS}) \\d{1,3}:\\d{1,3}(?:\\s?[-–]\\s?\\d{1,3}(?::\\d{1,3})?)?`);
const CHAPTER = new RegExp(`\\b(?:${BOOKS}) \\d{1,3}\\b`);
/** The first verse quoted in the description, or else a chapter named in the title. */
const findScripture = (title, description) => (`${title}\n${description}`.match(VERSE) || title.match(CHAPTER))?.[0] || null;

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

/** True for a scheduled premiere or live stream: YouTube's feed lists those days before they can be watched. */
async function isScheduled(id) {
  try {
    const response = await fetch(`https://www.youtube.com/embed/${id}`, {
      headers: { 'Accept-Language': 'en', Referer: 'https://livinghopeagoman.com/' }, signal: AbortSignal.timeout(5000)
    });
    return (await response.text()).includes('LIVE_STREAM_OFFLINE');
  } catch (error) {
    console.warn(`Could not check whether video ${id} is out yet:`, error.message);
    return false;
  }
}

/** Length and description from the video page. YouTube often refuses servers, so this may come back empty. */
async function readPage(id) {
  try {
    const ytdl = require('@distube/ytdl-core'); // big: only loaded when there is a new video
    const { videoDetails } = await withTimeout(ytdl.getBasicInfo(watchUrl(id)), 5000);
    const seconds = Number(videoDetails.lengthSeconds);
    return { duration: seconds > 0 ? formatDuration(seconds) : null, description: videoDetails.description || '' };
  } catch (error) {
    console.warn(`No extra details for video ${id}:`, error.message);
    return { duration: null, description: '', scheduled: /^(?:premieres|this live event|live in|scheduled)\b/i.test(error.message) };
  }
}

async function lookUp(id) {
  const [page, scheduled] = await Promise.all([readPage(id), isScheduled(id)]);
  return { ...page, scheduled: scheduled || Boolean(page.scheduled) };
}

// ---------------------------------------------------------------------------
// Adding videos
// ---------------------------------------------------------------------------
/** Speakers of these videos, the most frequent first. */
const speakersOf = (media) => {
  const count = new Map();
  media.forEach(({ name }) => { if (name) count.set(name, (count.get(name) || 0) + 1); });
  return [...count.keys()].sort((a, b) => count.get(b) - count.get(a));
};

const OTHER = 'Someone else…';
const CHANGE = 'Change the speaker';
// The bot reads the name back from the button that was pressed (routes/telegram.js).
const speakerKeyboard = (id, names) => ({
  inline_keyboard: [
    ...names.map((name, i) => [{ text: name, callback_data: `speaker:${id}:${i}` }]),
    [{ text: names.length ? OTHER : CHANGE, callback_data: `other:${id}` }]
  ]
});

async function announce(row, id, maybe, knownNames) {
  const intro = `🎬 New video on the website\n${row.title}`;
  const link = `https://youtu.be/${id}`; // replies are matched to the video by this link
  if (row.name) {
    return tellAdmins(`${intro}\n👤 ${row.name}\n${link}`, speakerKeyboard(id, []));
  }
  const names = [...new Set([maybe, ...knownNames].filter(Boolean))].slice(0, 4);
  return tellAdmins(`${intro}\n${link}\n\n❓ Who is speaking? The title does not say, so no speaker is shown yet.`, speakerKeyboard(id, names));
}

async function readChannel() {
  const response = await fetch(`${FEED}&t=${Date.now()}`, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`YouTube feed answered ${response.status}`);
  return parseFeed(await response.text());
}

/**
 * Fills in descriptions that were still missing when a video was added: YouTube's hub can be minutes ahead
 * of the feed, and only the feed has the description. Only blanks are filled, and only in a video's first week.
 * Returns the titles of the videos it filled in.
 */
async function fillBlanks(videos, media) {
  const rows = new Map(media.map((m) => [videoIdOf(m.video_url), m]));
  const filled = [];
  for (const video of videos) {
    const row = rows.get(video.id);
    const description = cleanDescription(video.description);
    if (!row || row.description?.trim() || !description || Date.now() - Date.parse(video.published) > FILL_BLANKS_MS) continue;
    const scripture = row.scripture || findScripture(row.title, description);
    await db.updateMedia(row.id, { description, scripture });
    filled.push(row.title);
  }
  return filled;
}

/**
 * Adds every channel video the site has not had before. Returns the new rows as `added`, as `waiting`
 * the titles of videos that are scheduled but not out yet (they are left for a later check), and as
 * `filled` the titles of videos whose missing description was filled in.
 * Each video is marked once, for good: that is what keeps a deleted video from coming back, and two
 * messages arriving together from adding it twice. Existing rows only ever have blanks filled in.
 * `announced` are videos from a hub message, which can be ahead of the feed.
 */
async function syncChannel(announced = []) {
  let feed = [];
  try {
    feed = await readChannel();
  } catch (error) {
    if (!announced.length) throw error;
    console.warn('Using the hub message only:', error.message);
  }
  const videos = [...new Map([...announced, ...feed].map((v) => [v.id, v])).values()];

  const [media, handled] = await Promise.all([db.getAllMedia(), db.listHandledVideos()]);
  const onSite = new Set(media.map((m) => videoIdOf(m.video_url)).filter(Boolean));
  // Only people from the church's own videos: the site also has sermons by outside preachers.
  const ours = new Set([...handled, ...videos.map((v) => v.id)]);
  const knownNames = speakersOf(media.filter((m) => ours.has(videoIdOf(m.video_url))));

  const unseen = videos.filter((v) => !handled.has(v.id)).sort((a, b) => Date.parse(a.published) - Date.parse(b.published));
  const details = new Map(await Promise.all(
    unseen.filter((v) => !onSite.has(v.id)).map(async (v) => [v.id, await lookUp(v.id)])
  ));

  const added = [];
  const waiting = [];
  for (const video of unseen) { // oldest first: the Media page puts the last one added at the top
    if (details.get(video.id)?.scheduled) {
      waiting.push(video.title);
      continue;
    }
    if (!(await db.markVideoHandled(video.id)) || onSite.has(video.id)) continue;
    const { title, speaker, maybe } = readTitle(video.title, knownNames);
    const description = cleanDescription(video.description || details.get(video.id).description);
    let row;
    try {
      row = await db.createMedia({
        title,
        name: speaker,
        date: new Date(Date.parse(video.published) + OMAN_MS).toISOString().slice(0, 10),
        description,
        video_url: watchUrl(video.id),
        audio_url: null,
        scripture: findScripture(title, description),
        series: null,
        duration: details.get(video.id).duration
      });
    } catch (error) {
      await db.unmarkVideo(video.id); // so the next check tries again
      throw error;
    }
    added.push(row);
    await announce(row, video.id, maybe, knownNames);
  }
  return { added, waiting, filled: await fillBlanks(videos, media) };
}

/** Sets the speaker of a video that is on the site. Returns the updated row, or null if it is not there. */
async function setSpeaker(videoId, name) {
  const row = (await db.getAllMedia()).find((m) => videoIdOf(m.video_url) === videoId);
  return row ? db.updateMedia(row.id, { name }) : null;
}

// ---------------------------------------------------------------------------
// YouTube's hub: it calls us when a video is published
// ---------------------------------------------------------------------------
const hubSecret = () => {
  const key = process.env.CRON_SECRET;
  return key ? crypto.createHmac('sha256', key).update('youtube-hub').digest('hex') : null;
};

/** Asks the hub to call `callback`. This lasts at most 10 days, so the daily check renews it. */
async function subscribe(callback) {
  const response = await fetch(HUB, {
    method: 'POST',
    body: new URLSearchParams({
      'hub.callback': callback,
      'hub.topic': TOPIC,
      'hub.mode': 'subscribe',
      'hub.verify': 'async',
      'hub.secret': hubSecret(),
      'hub.lease_seconds': '864000'
    }),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error(`YouTube hub answered ${response.status}: ${(await response.text()).slice(0, 200)}`);
}

module.exports = {
  TOPIC, videoIdOf, watchUrl, parseFeed, readTitle, cleanDescription, findScripture, formatDuration, withTimeout,
  speakerKeyboard, syncChannel, setSpeaker, hubSecret, subscribe
};
