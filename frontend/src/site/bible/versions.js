import { BOOKS } from './books';
import names from './names.json';

// The NIV is copyrighted, so its text comes live from YouVersion and is never stored here.
// It appears once VITE_YOUVERSION_APP_KEY is set (see README, "Bible versions").
const YOUVERSION_KEY = import.meta.env.VITE_YOUVERSION_APP_KEY;
const YOUVERSION_API = 'https://api.youversion.com/v1/bibles';

const CC_BY_SA = {
  label: 'CC BY-SA 4.0',
  href: 'https://creativecommons.org/licenses/by-sa/4.0/',
  changes: 'The layout was changed for this website, and footnotes and cross-references were left out.',
};

const ENGLISH = { lang: 'en', testaments: ['Old Testament', 'New Testament'] };

/**
 * The first version is what a new visitor sees.
 * `verseLines`: the source has few paragraph marks, so each verse starts on its own line.
 */
export const VERSIONS = [
  { ...ENGLISH, id: 'niv', label: 'NIV®', name: 'New International Version®', youversionId: 111, publisher: { label: 'Visit Biblica, publisher of the NIV®', href: 'https://www.biblica.com/' } },
  { ...ENGLISH, id: 'bsb', label: 'BSB', name: 'Berean Standard Bible', credit: 'The Berean Standard Bible is in the public domain.' },
  { ...ENGLISH, id: 'kjv', label: 'KJV', verseLines: true, name: 'King James Version', credit: 'The King James Version is in the public domain.' },
  { id: 'ml', lang: 'ml', language: 'Malayalam', testaments: ['പഴയ നിയമം', 'പുതിയ നിയമം'], verseLines: true, label: 'മലയാളം', name: 'സത്യവേദപുസ്തകം', credit: 'Malayalam Bible 1910 in contemporary orthography. Copyright © 2015 The Free Bible Foundation.', license: { ...CC_BY_SA, changes: `${CC_BY_SA.changes} Titus 2 and 3 come from the 1910 edition.` } },
  { id: 'hi', lang: 'hi', language: 'Hindi', testaments: ['पुराना नियम', 'नया नियम'], verseLines: true, label: 'हिन्दी', name: 'इंडियन रिवाइज्ड वर्जन (IRV)', credit: 'Hindi Indian Revised Version. Copyright © 2017, 2018, 2019 Bridge Connectivity Solutions.', license: CC_BY_SA },
  { id: 'ta', lang: 'ta', language: 'Tamil', testaments: ['பழைய ஏற்பாடு', 'புதிய ஏற்பாடு'], verseLines: true, label: 'தமிழ்', name: 'இண்டியன் ரிவைஸ்டு வெர்ஸன் (IRV)', credit: 'Tamil Indian Revised Version. Copyright © 2017, 2019 Bridge Connectivity Solutions.', license: CC_BY_SA },
].filter((v) => !v.youversionId || YOUVERSION_KEY);

/** The book's name in the version's own language. */
export const bookName = (version, book) => names[version.id]?.[BOOKS.indexOf(book)] || book.name;

/* ------------------------- Versions stored on this site ------------------------ */
const files = new Map();
const loadBook = (version, book) => {
  const url = `/scripture/${version.id}/${book.code}.json`;
  if (!files.has(url)) {
    files.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: ${r.status}`);
      return r.json();
    }).catch((e) => { files.delete(url); throw e; }));
  }
  return files.get(url);
};

/* ------------------------------ NIV, from YouVersion --------------------------- */
const youversion = async (path) => {
  const r = await fetch(`${YOUVERSION_API}/${path}`, { headers: { 'X-YVP-App-Key': YOUVERSION_KEY } });
  if (!r.ok) throw new Error(`YouVersion ${path}: ${r.status}`);
  return r.json();
};

// Keep the copyright lines and the publisher's link: the NIV may only be shown with them.
// Both are only remembered in memory, for this visit: nothing of the NIV is ever stored.
const visit = new Map();
const once = (path) => {
  if (!visit.has(path)) visit.set(path, youversion(path).catch((e) => { visit.delete(path); throw e; }));
  return visit.get(path);
};
const loadFromYouVersion = async (version, book, chapter) => {
  const [passage, details] = await Promise.all([
    once(`${version.youversionId}/passages/${book.code}.${chapter}?format=html&include_headings=true&include_notes=true`),
    once(String(version.youversionId)),
  ]);
  const credit = details.copyright?.trim() || details.promotional_content?.trim();
  if (!passage.content || !credit) throw new Error('YouVersion returned no text or no copyright line');
  return { html: passage.content, credit };
};

/** One chapter: `blocks` for versions stored here, `html` from YouVersion, and the `credit` to show with it. */
export const loadChapter = async (version, book, chapter) => {
  if (version.youversionId) return loadFromYouVersion(version, book, chapter);
  return { blocks: (await loadBook(version, book))[chapter - 1], credit: version.credit };
};
