// Telegram bot, for two things:
//  - paste the weekly Bible study message into a private chat with the bot and it is saved to
//    `bible_studies`, the same table the admin panel edits, so it appears on the home page;
//  - it tells the admins about each new YouTube video and asks who is speaking when the title does
//    not say (../youtube.js). They answer with a button, or by replying with the name.
//
// Telegram calls POST /api/telegram/webhook for each message. Setup steps are in the README
// ("Telegram bot"). Environment:
//   TELEGRAM_WEBHOOK_SECRET    the secret_token given to setWebhook; requests without it are refused
//   TELEGRAM_ALLOWED_USER_IDS  comma-separated Telegram user ids allowed to use the bot
//   TELEGRAM_BOT_TOKEN         lets the bot write first, about new videos

const crypto = require('crypto');
const express = require('express');
const { db, omanToday } = require('../database');
const { parseBibleStudyMessage } = require('../bibleStudyMessage');
const { allowedUserIds, callTelegram } = require('../telegramApi');
const { videoIdOf, speakerKeyboard, setSpeaker, syncChannel } = require('../youtube');

const router = express.Router();

const DAY_MS = 24 * 3600 * 1000;
const SHOWN_DAYS_BEFORE = 6; // the home page shows a study from 6 days before it (see studyIsUpcoming)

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
const reply = (res, message, text, extra) => res.json({
  method: 'sendMessage',
  chat_id: message.chat.id,
  text,
  reply_parameters: { message_id: message.message_id, allow_sending_without_reply: true },
  link_preview_options: { is_disabled: true },
  ...extra
});

const HOW_TO = 'Paste the weekly Bible Study message here, in the usual format, and I will put it on the website. '
  + 'Sending a message for a date that is already on the site updates that study.\n\n'
  + 'New YouTube videos go on the Media page by themselves, and I ask you who is speaking when the title does not say. '
  + 'Send /videos to check YouTube right now.';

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

// ---------------------------------------------------------------------------
// Speakers of YouTube videos
// ---------------------------------------------------------------------------
const NOT_THERE = 'That video is no longer on the website, so there is nothing to change.';
const speakerSaved = (row, videoId) => `✅ Speaker saved\n${row.title}\n👤 ${row.name}\nhttps://youtu.be/${videoId}`;

/** A name typed as a reply to one of the bot's messages about a video. */
async function saveTypedSpeaker(res, message, videoId, text) {
  const name = text.trim().replace(/[ \t]+/g, ' ');
  if (name.includes('\n') || name.length < 2 || name.length > 80) {
    return reply(res, message, 'Please reply with just the name, for example: Pr. Name Surname');
  }
  const row = await setSpeaker(videoId, name);
  if (!row) return reply(res, message, NOT_THERE);
  return reply(res, message, speakerSaved(row, videoId), { reply_markup: speakerKeyboard(videoId, []) });
}

/** A press on one of the buttons under such a message. */
async function answerButton(res, press) {
  const done = (text) => res.json({ method: 'answerCallbackQuery', callback_query_id: press.id, ...(text && { text }) });
  const [, action, videoId, place] = String(press.data || '').match(/^(speaker|other):([\w-]{11})(?::(\d))?$/) || [];
  if (!action || !allowedUserIds().has(String(press.from?.id ?? ''))) return done('Sorry, that is not possible.');

  try {
    // Telegram leaves the buttons out of very old messages; then the name has to be typed.
    const name = action === 'speaker' && press.message?.reply_markup?.inline_keyboard?.[place]?.[0]?.text;
    if (name) {
      const row = await setSpeaker(videoId, name);
      if (!row) return done(NOT_THERE);
      await callTelegram('editMessageText', {
        chat_id: press.message.chat.id,
        message_id: press.message.message_id,
        text: speakerSaved(row, videoId),
        reply_markup: speakerKeyboard(videoId, []),
        link_preview_options: { is_disabled: true }
      });
      return done('Saved');
    }
    await callTelegram('sendMessage', {
      chat_id: press.from.id,
      text: `Who is speaking in this video? Reply to this message with the name, exactly as it should appear.\nhttps://youtu.be/${videoId}`,
      reply_markup: { force_reply: true, input_field_placeholder: 'Pr. Name Surname' },
      link_preview_options: { is_disabled: true }
    });
    return done();
  } catch (error) {
    console.error('Telegram speaker button failed:', error);
    return done('Something went wrong. Please try again in a minute.');
  }
}

router.post('/webhook', async (req, res) => {
  if (!process.env.TELEGRAM_WEBHOOK_SECRET) {
    return res.status(404).json({ success: false, error: 'Endpoint not found' });
  }
  if (!secretMatches(req.get('X-Telegram-Bot-Api-Secret-Token'))) {
    return res.status(401).json({ success: false, error: 'Unauthorized' });
  }

  if (req.body?.callback_query) return answerButton(res, req.body.callback_query);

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

  const about = message.reply_to_message?.from?.is_bot && videoIdOf(message.reply_to_message.text);
  if (about || /^\/videos\b/i.test(text.trim())) {
    try {
      if (about) return await saveTypedSpeaker(res, message, about, text);
      const { added, waiting, filled } = await syncChannel();
      return reply(res, message, [
        added.length ? `Added ${added.length} from YouTube.` : 'There is nothing new to add from YouTube.',
        ...filled.map((title) => `📝 Filled in the missing description: ${title}`),
        ...waiting.map((title) => `🕗 Not out yet, so not added: ${title}`)
      ].join('\n'));
    } catch (error) {
      console.error('Telegram video request failed:', error);
      return reply(res, message, 'Sorry, something went wrong. Please try again in a minute, or use the admin panel.');
    }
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
