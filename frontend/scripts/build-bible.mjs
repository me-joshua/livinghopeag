/**
 * Turns one Bible translation into the files the /bible page reads.
 *
 *   node scripts/build-bible.mjs <version id> <folder of .usfm files>
 *
 * Download "<name>_usfm.zip" from https://ebible.org and unzip it outside this project.
 * Only use translations that are public domain or Creative Commons. Then list the
 * version, with its copyright line, in src/site/bible/versions.js.
 *
 * Writes public/scripture/<version id>/<BOOK>.json: a list of chapters, each a list of blocks.
 *   ['p', [1, 'text'], [2, 'text']]   paragraph; a plain string carries on the verse before it
 *   ['q', ...] / ['r', ...]           line of poetry / indented line of poetry
 *   ['h', 'text'] / ['d', 'text']     section heading / psalm title, speaker or closing note
 *   ['b']                             gap between verses of poetry
 * Footnotes, cross-references, pictures and introductions are left out.
 *
 * scripts/bible-fixes/<version id>-<BOOK>.usfm holds chapters that replace wrong ones in the source.
 */
import fs from 'node:fs';
import path from 'node:path';
import { BOOKS } from '../src/site/bible/books.js';

const [id, source] = process.argv.slice(2);
if (!/^[a-z0-9]+$/.test(id || '') || !source) {
  console.error('Usage: node scripts/build-bible.mjs <version id> <folder of .usfm files>');
  process.exit(1);
}
const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public/scripture', id);
const namesFile = path.join(root, 'src/site/bible/names.json');

const KIND = {
  p: 'p', m: 'p', nb: 'p', mi: 'p', pm: 'p', pmo: 'p', pmc: 'p', pc: 'p', pi: 'p', pr: 'p',
  q: 'q', li: 'q', qc: 'q', qr: 'r', qm: 'q',
  s: 'h', ms: 'h', qa: 'h', d: 'd', sp: 'd', b: 'b',
};
const SKIP = new Set(['id', 'ide', 'h', 'toc', 'mt', 'r', 'mr', 'cl', 'cp', 'cd', 'rem', 'sts', 'usfm', 'fp']);

const kindOf = (marker) => {
  const [, name, level] = marker.match(/^([a-z]+)(\d*)$/);
  if (SKIP.has(name)) return null;
  if (!KIND[name]) throw new Error(`Unknown marker \\${marker}`);
  return (name === 'q' || name === 'li') && Number(level) > 1 ? 'r' : KIND[name];
};

const clean = (usfm) => usfm
  .replace('Testing ag live sync ', '') // left in Titus 1:1 of mal2015 by its publisher
  .replace(/(?<=\s)\*(?=\\wj\s)/g, '') // stray asterisks in Mark, also in mal2015
  .replace(/\\(f|fe|x|fig)\s[\s\S]*?\\\1\*/g, '')
  .replace(/\\bdit\s([\s\S]*?)\\bdit\*/g, (_, t) => (/^\s*\(.*\d.*\)\s*$/.test(t) ? '' : t)) // inline cross-references
  .replace(/\\p\s+\\k\s([\s\S]*?)\\k\*/g, '\\sp $1\n\\p ') // speaker labels in Song of Solomon
  .replace(/\\\+?w\s([^\\|]*)(\|[^\\]*)?\\\+?w\*/g, '$1')
  .replace(/\\\+?(add|nd|wj|it|bd|bdit|qs|tl|k|sc|em|pn|bk|qt|sig)(\*|\s)/g, '');

const tidy = (s) => s.replace(/¶/g, '').replace(/\s+/g, ' ').replace(/ ([,.;:!?।])/g, '$1');

const readChapter = (usfm) => {
  const blocks = [];
  let block = null;
  const open = (kind) => { block = [kind]; blocks.push(block); };
  for (const [, marker, body] of usfm.matchAll(/\\([a-z]+\d*)(?=\s|$)([^\\]*)/g)) {
    if (marker === 'v') {
      const [, number, text] = body.match(/^\s*(\d+(?:-\d+)?)\s*([\s\S]*)$/);
      if (!block || block[0] === 'h' || block[0] === 'd' || block[0] === 'b') open('p');
      block.push([number.includes('-') ? number : Number(number), text]);
      continue;
    }
    const kind = kindOf(marker);
    if (!kind) continue;
    open(kind);
    if (body.trim()) block.push(body);
  }
  const filled = blocks
    .map(([kind, ...parts]) => [kind, ...parts
      .map((s) => (Array.isArray(s) ? [s[0], tidy(s[1]).trim()] : tidy(s).trim()))
      .filter((s) => s !== '')])
    .filter((b) => b[0] === 'b' || b.length > 1);
  // A heading with nothing under it is a closing note, such as "Written from Rome" in the KJV.
  if (filled.at(-1)?.[0] === 'h') filled.at(-1)[0] = 'd';
  // Gaps only matter between two lines of poetry.
  const isLine = (b) => b && (b[0] === 'q' || b[0] === 'r');
  return filled.filter((b, i) => b[0] !== 'b' || (isLine(filled[i - 1]) && isLine(filled[i + 1])));
};

const versesOf = (chapter) => chapter.flatMap((b) => b.slice(1)).filter(Array.isArray).map((v) => v[1]);

const files = fs.readdirSync(source).filter((f) => f.endsWith('.usfm'));
const names = {};
fs.mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const usfm = fs.readFileSync(path.join(source, file), 'utf8');
  const code = usfm.match(/\\id\s+(\w{3})/)[1];
  const book = BOOKS.find((b) => b.code === code);
  if (!book) continue; // front matter, glossaries
  names[code] = usfm.match(/^\\h\s+(.+)$/m)[1].trim().replace(/^(\d)\.\s*/, '$1 ');
  const chapters = clean(usfm).split(/\\c\s+\d+/).slice(1).map(readChapter);
  const fix = path.join(root, 'scripts/bible-fixes', `${id}-${code}.usfm`);
  if (fs.existsSync(fix)) {
    for (const [, n, text] of fs.readFileSync(fix, 'utf8').matchAll(/\\c (\d+)([^]*?)(?=\\c |$)/g)) chapters[n - 1] = readChapter(clean(text));
  }
  const repeat = chapters.findIndex((c, i) => i && versesOf(c).filter((v) => versesOf(chapters[i - 1]).includes(v)).length > versesOf(c).length / 2);
  if (repeat > 0) throw new Error(`${code} ${repeat + 1} repeats the chapter before it. Correct it in scripts/bible-fixes.`);
  if (chapters.length !== book.chapters) throw new Error(`${code}: ${chapters.length} chapters, expected ${book.chapters}`);
  const json = JSON.stringify(chapters);
  if (json.includes('\\\\') || json.includes('|')) throw new Error(`${code}: markup left in the text`);
  fs.writeFileSync(path.join(outDir, `${code}.json`), json);
}
const absent = BOOKS.filter((b) => !names[b.code]);
if (absent.length) throw new Error(`Missing books: ${absent.map((b) => b.code).join(', ')}`);

const all = fs.existsSync(namesFile) ? JSON.parse(fs.readFileSync(namesFile, 'utf8')) : {};
all[id] = BOOKS.map((b) => names[b.code]);
fs.writeFileSync(namesFile, `${JSON.stringify(all, null, 1)}\n`);
console.log(`${id}: ${files.length} files read, 66 books written`);
