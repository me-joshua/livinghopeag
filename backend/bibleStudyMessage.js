// Reads the weekly Bible study announcement (the message shared on WhatsApp) and turns it
// into a `bible_studies` row. The expected shape, as sent each week:
//
//   Bible Study-22/12/2026
//   Lead by: Pr. Nimson Kurian Varghese
//
//   Today's topic:
//    *" Romans"*
//    *"റോമാർക്ക് എഴുതിയ ലേഖനം "*
//
//   To join the meeting on Google Meet, click this link:
//   https://meet.google.com/ear-crfw-hjw
//   Or open Meet and enter this code: ear-crfw-hjw
//
//   Gulf time : 8.00 pm
//   IST : 9.30 pm ( India)
//   London: 4.00 pm
//   New york: 11.00 am
//
// The date is day/month/year. WhatsApp *bold*, quotes, blank lines and extra spaces are ignored.
// The times are stored the way the admin panel stores them ("Gulf time: 8.00 pm | IST: 9.30 pm | ..."),
// because the home page splits on "|" and starts its countdown from the Gulf-time entry.

const MALAYALAM = /[\u0D00-\u0D7F]/;
const DMY_DATE = /(?<!\d)(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4}|\d{2})(?!\d)/;
const ISO_DATE = /(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/;
const LEADER_LINE = /^(?:lead|led)\s*by\b\s*[:\-–]?\s*(.+)$/i;
const TOPIC_HEADER = /\btoday['’`]?s\s+topic\b\s*[:\-–]?\s*(.*)$/i;
// Lines that end the topic block: the joining instructions ("To join the meeting on Google Meet, click this link:").
const JOIN_LINE = /\bto join\b|\bgoogle meet\b|\bopen meet\b|\bthis code\b|\bmeeting code\b|:$/i;
// "Gulf time : 8.00 pm", "IST : 9.30 pm ( India)", "New york: 11 am"
const TIME_LINE = /^([^:]*[A-Za-z][^:]*?)\s*:\s*(\d{1,2})(?:\s*[.:]\s*(\d{2}))?\s*([ap])\.?\s*m\b/i;
const URL = /https?:\/\/[^\s<>"'*]+/i;
const MEET_CODE = /\bcode\b\s*[:\-–]?\s*([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)/i;
const GULF = /\b(gulf|oman|gst)\b/i;

/** Removes WhatsApp formatting (*bold*, ~strike~, _italic_) and wrapping quotes, and tidies spaces. */
const clean = (value) => String(value || '')
  .replace(/[*~]/g, '')
  .replace(/\s+/g, ' ')
  .replace(/^[\s"'“”‘’„`_]+|[\s"'“”‘’„`_]+$/g, '');

/** "22/12/2026" (day/month/year) or "2026-12-22" → "2026-12-22"; null if absent or not a real day. */
function findDate(text) {
  let y; let m; let d;
  const iso = text.match(ISO_DATE);
  const dmy = text.match(DMY_DATE);
  if (iso && (!dmy || iso.index <= dmy.index)) {
    [y, m, d] = iso.slice(1).map(Number);
  } else if (dmy) {
    [d, m, y] = dmy.slice(1).map(Number);
    if (y < 100) y += 2000;
  } else {
    return null;
  }
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

/** One "Label: time" line, with the time written the way the site expects ("8.00 pm"). */
function parseTimeLine(line) {
  const match = clean(line).match(TIME_LINE);
  if (!match) return null;
  const label = match[1].replace(/^[^A-Za-z]+/, '').replace(/\s+/g, ' ').trim();
  const hour = Number(match[2]);
  const minutes = match[3] || '00';
  if (!label || /^https?$/i.test(label) || hour < 1 || hour > 12 || Number(minutes) > 59) return null;
  return `${label}: ${hour}.${minutes} ${match[4].toLowerCase()}m`;
}

/** The topic lines under "Today's topic:" (English, then usually Malayalam), up to the joining instructions. */
function findTopics(lines) {
  const start = lines.findIndex((line) => TOPIC_HEADER.test(clean(line)));
  if (start === -1) return [];

  const topics = [];
  const sameLine = clean(clean(lines[start]).match(TOPIC_HEADER)[1]);
  if (sameLine) topics.push(sameLine);

  for (const raw of lines.slice(start + 1)) {
    const line = clean(raw);
    if (!line) continue;
    if (topics.length === 2 || URL.test(line) || JOIN_LINE.test(line) || LEADER_LINE.test(line) || parseTimeLine(line)) break;
    topics.push(line);
  }
  return topics;
}

/**
 * Parses an announcement.
 * Returns { study, missing, warnings }:
 *   study    — the row to save (columns of `bible_studies`; absent optional fields are null)
 *   missing  — required fields that could not be found (date, topic, leader), same rule as the admin panel
 *   warnings — optional details that were not found, for the reply to mention
 */
function parseBibleStudyMessage(text) {
  const source = String(text || '').replace(/\r\n?/g, '\n');
  const lines = source.split('\n');

  const date = findDate(source);

  const leaderLine = lines.map(clean).find((line) => LEADER_LINE.test(line));
  const leader = leaderLine ? clean(leaderLine.match(LEADER_LINE)[1]) : '';

  const topics = findTopics(lines);
  const english = topics.find((t) => !MALAYALAM.test(t));
  const malayalam = topics.find((t) => MALAYALAM.test(t));
  const topic = english || malayalam || '';
  const topicAlternate = english ? malayalam || topics.find((t) => t !== english) || null : null;

  const link = (source.match(URL) || [''])[0].replace(/[.,;:)\]]+$/, '');
  const codeMatch = source.match(MEET_CODE);
  const linkCode = (link.match(/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})\b/i) || [])[1];
  const meetCode = codeMatch ? codeMatch[1] : linkCode || null;

  const times = lines.map(parseTimeLine).filter(Boolean);

  const missing = [];
  if (!date) missing.push('date (e.g. "Bible Study-22/12/2026")');
  if (!topic) missing.push('topic (the line under "Today\'s topic:")');
  if (!leader) missing.push('leader (e.g. "Lead by: Pr. Name")');

  const warnings = [];
  if (!link) warnings.push('No meeting link was found, so the site will not show a Join button.');
  if (!times.length) warnings.push('No times were found, so the site will not list them. The countdown will assume 8.00 pm Oman time.');
  else if (!times.some((t) => GULF.test(t))) warnings.push('No Gulf time was found. The countdown will use the first time listed as Oman time.');

  return {
    study: {
      date,
      topic_english: topic || null,
      topic_malayalam: topicAlternate,
      leader: leader || null,
      meet_link: link || null,
      meet_code: meetCode,
      time_description: times.length ? times.join(' | ') : null
    },
    missing,
    warnings
  };
}

module.exports = { parseBibleStudyMessage };
