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

/** The first version is what a new visitor sees. */
export const VERSIONS = [
  { id: 'niv', lang: 'en', label: 'NIV · English', name: 'New International Version', youversionId: 111 },
  { id: 'bsb', lang: 'en', label: 'BSB · English', name: 'Berean Standard Bible', credit: 'The Berean Standard Bible is in the public domain.' },
  { id: 'kjv', lang: 'en', label: 'KJV · English', name: 'King James Version', credit: 'The King James Version is in the public domain.' },
  { id: 'ml', lang: 'ml', label: 'മലയാളം', name: 'സത്യവേദപുസ്തകം', credit: 'Malayalam Bible 1910 in contemporary orthography. Copyright © 2015 The Free Bible Foundation.', license: CC_BY_SA },
  { id: 'hi', lang: 'hi', label: 'हिन्दी', name: 'इंडियन रिवाइज्ड वर्जन (IRV)', credit: 'Hindi Indian Revised Version. Copyright © 2017, 2018, 2019 Bridge Connectivity Solutions.', license: CC_BY_SA },
  { id: 'ta', lang: 'ta', label: 'தமிழ்', name: 'இண்டியன் ரிவைஸ்டு வெர்ஸன் (IRV)', credit: 'Tamil Indian Revised Version. Copyright © 2017, 2019 Bridge Connectivity Solutions.', license: CC_BY_SA },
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

const SKIPPED = '.yv-n, .r, .mr, .sr'; // footnotes and cross-references
const kindOf = (el) => {
  if (el.matches('.yv-h, .qa')) return 'h';
  if (el.matches('.d, .sp')) return 'd';
  if (el.matches('.b')) return 'b';
  if (el.matches('.q2, .q3, .q4, .qr, .li2, .li3, .li4')) return 'r';
  if (el.matches('.q, .q1, .qc, .li, .li1')) return 'q';
  return 'p';
};

/** Turns YouVersion's HTML into the blocks described in scripts/build-bible.mjs. */
export const blocksFromHtml = (html) => {
  const blocks = [];
  let block = null;
  const add = (text) => {
    if (!block) { if (!text.trim()) return; block = ['p']; blocks.push(block); }
    const last = block[block.length - 1];
    if (Array.isArray(last)) last[1] += text;
    else if (block.length > 1) block[block.length - 1] += text;
    else block.push(text);
  };
  const walk = (node) => {
    for (const child of node.childNodes) {
      if (child.nodeType === 3) { add(child.textContent); continue; }
      if (child.nodeType !== 1 || child.matches(SKIPPED)) continue;
      if (child.matches('.yv-v')) {
        if (!block) { block = ['p']; blocks.push(block); }
        block.push([child.getAttribute('v'), '']);
      } else if (child.matches('.yv-vlbl')) {
        const last = block?.[block.length - 1];
        if (Array.isArray(last)) last[0] = child.textContent.trim() || last[0];
      } else if (child.matches('.nd, .sc')) {
        add(child.textContent.toUpperCase()); // "the Lord" in small capitals means God's name, the LORD
      } else if (child.matches('div, p, tr, li')) {
        block = [kindOf(child)];
        blocks.push(block);
        walk(child);
        block = null;
      } else {
        walk(child);
        if (child.matches('td, th')) add(' ');
      }
    }
  };
  walk(new DOMParser().parseFromString(html, 'text/html').body);

  const tidy = (s) => s.replace(/\s+/g, ' ').trim();
  return blocks
    .map(([kind, ...parts]) => [kind, ...parts.map((s) => (Array.isArray(s) ? [s[0], tidy(s[1])] : tidy(s))).filter(Boolean)])
    .filter((b) => b[0] === 'b' || b.length > 1);
};

const loadFromYouVersion = async (version, book, chapter) => {
  const [passage, details] = await Promise.all([
    youversion(`${version.youversionId}/passages/${book.code}.${chapter}?format=html&include_headings=true`),
    youversion(version.youversionId),
  ]);
  const blocks = blocksFromHtml(passage.content);
  const credit = details.copyright?.trim() || details.promotional_content?.trim();
  if (!blocks.length || !credit) throw new Error('YouVersion returned no text or no copyright line');
  return { blocks, credit };
};

/** One chapter as `{ blocks, credit }`. */
export const loadChapter = async (version, book, chapter) => {
  if (version.youversionId) return loadFromYouVersion(version, book, chapter);
  return { blocks: (await loadBook(version, book))[chapter - 1], credit: version.credit };
};
