// Telegram bot: paste the weekly Bible study message into a private chat with the bot and it is
// saved to `bible_studies`, the same table the admin panel edits, so it appears on the home page.
//
// Telegram calls POST /api/telegram/webhook for each message. Setup steps are in the README
// ("Telegram bot"). Environment:
//   TELEGRAM_WEBHOOK_SECRET    the secret_token given to setWebhook; requests without it are refused
//   TELEGRAM_ALLOWED_USER_IDS  comma-separated Telegram user ids allowed to add studies
// The bot token itself is only needed by scripts/telegram-webhook.js, which registers the webhook.

const crypto = require('crypto');
const express = require('express');
const { db, omanToday } = require('../database');
const { parseBibleStudyMessage } = require('../bibleStudyMessage');

const router = express.Router();

const DAY_MS = 24 * 3600 * 1000;
const SHOWN_DAYS_BEFORE = 6; // the home page shows a study from 6 days before it (see studyIsUpcoming)

const allowedUserIds = () => new Set(
  (process.env.TELEGRAM_ALLOWED_USER_IDS || '').split(',').map((id) => id.trim()).filter(Boolean)
);

const secretMatches = (given) => {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET || '';
  if (!expected || typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// Dates are calendar days ("2026-12-22"); the database may also return them as a timestamp.
const dayMs = (value) => Date.parse(`${String(value).slice(0, 10)}T00:00:00Z`);
const formatDay = (value) => new Date(dayMs(value)).toLocaleDateString('en-GB', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
});
const addDays = (value, days) => new Date(dayMs(value) + days * DAY_MS).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((dayMs(to) - dayMs(from)) / DAY_MS);

/**
 * Answers in the webhook response itself (Telegram runs the method it names), so no outgoing
 * request is needed and nothing is left running after the serverless function returns.
 */
const reply = (res, message, text) => res.json({
  method: 'sendMessage',
  chat_id: message.chat.id,
  text,
  reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true },
  link_preview_options: { is_disabled: true }
});

const HOW_TO = 'Paste the weekly Bible Study message here, in the usual format, and I will put it on the website. '
  + 'Sending a message for a date that is already on the site updates that study.';

const describeStudy = (study) => [
  `📅 ${formatDay(study.date)}`,
  `📖 ${study.topic_english}`,
  study.topic_malayalam && `     ${study.topic_malayalam}`,
  `👤 Led by ${study.leader}`,
  study.meet_link && `🔗 ${study.meet_link}${study.meet_code ? ` (code ${study.meet_code})` : ''}`,
  study.time_description && `🕗 ${study.time_description}`
].filter(Boolean).join('\n');

/** When the saved study will be visible on the home page. */
async function visibilityNote(saved) {
  let upcoming;
  try {
    upcoming = await db.getUpcomingBibleStudy();
  } catch (error) {
    return ''; // the study is already saved; this note is only a courtesy
  }
  if (upcoming && upcoming.id !== saved.id) {
    return `The study on ${formatDay(upcoming.date)} comes first, so this one shows on the home page after it.`;
  }
  const days = daysBetween(omanToday(), saved.date);
  if (days <= SHOWN_DAYS_BEFORE) return 'It is showing on the home page now.';
  return `It will appear on the home page from ${formatDay(addDays(saved.date, -SHOWN_DAYS_BEFORE))}.`;
}

async function saveStudy(text) {
  const { study, missing, warnings } = parseBibleStudyMessage(text);

  if (missing.length) {
    return `I could not read this message. Missing: ${missing.join('; ')}.\n\n${HOW_TO}`;
  }
  if (study.date < omanToday()) {
    return `${formatDay(study.date)} has already passed, so I did not add it. Please check the date on the first line.`;
  }

  const existing = await db.getBibleStudyByDate(study.date);
  const saved = existing
    // Only overwrite what this message contains; a detail it lacks keeps its current value.
    ? await db.updateBibleStudy(existing.id, Object.fromEntries(Object.entries(study).filter(([, v]) => v !== null)))
    : await db.createBibleStudy(study);
  if (!saved) throw new Error('Bible study row disappeared while it was being updated');

  return [
    existing ? '✅ Updated the Bible study for this date' : '✅ Added to the website',
    '',
    describeStudy(saved),
    '',
    await visibilityNote(saved),
    ...warnings.map((w) => `⚠️ ${w}`)
  ].join('\n').trim();
}

router.post('/webhook', async (req, res) => {
  if (!process.env.TELEGRAM_WEBHOOK_SECRET) {
    return res.status(404).json({ success: false, error: 'Endpoint not found' });
  }
  if (!secretMatches(req.get('X-Telegram-Bot-Api-Secret-Token'))) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  const message = req.body?.message || req.body?.edited_message;
  const text = message && (message.text || message.caption);
  // Only private chats with text; everything else (stickers, groups, joins) is acknowledged and ignored.
  if (!message?.chat || message.chat.type !== 'private' || typeof text !== 'string') {
    return res.sendStatus(200);
  }

  const userId = String(message.from?.id ?? '');
  const allowed = allowedUserIds().has(userId);

  if (/^\/(start|help)\b/i.test(text.trim())) {
    return reply(res, message, `${allowed ? HOW_TO : 'This bot is for Living Hope AG website admins.'}\n\nYour Telegram user ID is ${userId}.`);
  }
  if (!allowed) {
    return reply(res, message, `Sorry, you are not allowed to update the website. Your Telegram user ID is ${userId}: ask the website admin to add it.`);
  }

  try {
    return reply(res, message, await saveStudy(text));
  } catch (error) {
    console.error('Telegram bible study failed:', error);
    // Still answer 200, or Telegram keeps re-sending the same message.
    return reply(res, message, 'Sorry, something went wrong and the study was not saved. Please try again in a minute, or add it from the admin panel.');
  }
});

module.exports = router;
