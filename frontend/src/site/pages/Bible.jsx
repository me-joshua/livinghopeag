import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, WifiOff } from 'lucide-react';
import { Empty, Loading } from '../ui/motion';
import { BOOKS } from '../bible/books';
import { VERSIONS, bookName, loadChapter } from '../bible/versions';
import { CHURCH } from '../content';
import { applyPageMeta } from '../seo';
import Passage from '../bible/Passage';
import VerseNumber from '../bible/VerseNumber';
import { PlaceSheet, VersionSheet } from '../bible/Sheets';
import '../bible/bible.css';

const START = { book: BOOKS[0], chapter: 1 }; // Genesis 1

/* The visitor's chosen version, kept on their own device. */
const KEY = 'lhag-bible';
const rememberedVersion = () => {
  try { return JSON.parse(localStorage.getItem(KEY))?.version; } catch { return undefined; }
};
const rememberVersion = (version) => {
  try { localStorage.setItem(KEY, JSON.stringify({ version })); } catch { /* storage blocked */ }
};

const findPlace = (slug, chapter = 1) => {
  const book = BOOKS.find((b) => b.slug === slug);
  const n = Number(chapter);
  return book && Number.isInteger(n) && n >= 1 && n <= book.chapters ? { book, chapter: n } : null;
};

const neighbour = (book, chapter, step) => {
  if (chapter + step >= 1 && chapter + step <= book.chapters) return { book, chapter: chapter + step };
  const next = BOOKS[BOOKS.indexOf(book) + step];
  return next && { book: next, chapter: step > 0 ? 1 : next.chapters };
};

/** Keeps showing the previous chapter or version until the new one has arrived. */
const useChapter = (version, book, chapter) => {
  const key = `${version.id}/${book.code}/${chapter}`;
  const [shown, setShown] = useState({});
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let stale = false;
    loadChapter(version, book, chapter).then(
      (data) => { if (!stale) setShown({ key, version, ...data }); },
      (error) => {
        console.error('Could not load the chapter:', error);
        if (!stale) setShown({ key, failed: true });
      },
    );
    return () => { stale = true; };
  }, [key, version, book, chapter, attempt]);
  const retry = () => { setShown({}); setAttempt((n) => n + 1); };
  return { ...shown, isCurrent: shown.key === key, retry };
};

const Parts = ({ parts }) => parts.map((part, i) => {
  const text = Array.isArray(part) ? part[1] : part;
  const next = text.endsWith('—') ? '' : ' ';
  const space = Array.isArray(parts[i + 1]) ? '\u00a0' : next; // the no-break space ties the next verse number to this text
  return Array.isArray(part)
    ? <React.Fragment key={i}><VerseNumber startsLine={i === 0}>{part[0]}</VerseNumber>{part[1]}{space}</React.Fragment>
    : <React.Fragment key={i}>{part}{space}</React.Fragment>;
});

const splitVerses = (parts) => {
  const verses = [];
  parts.forEach((part) => {
    if (Array.isArray(part) || !verses.length) verses.push([part]); else verses[verses.length - 1].push(part);
  });
  return verses;
};

/** Groups the lines of a poem by verse: phones show the lines one under another, wider screens run them on. */
const toItems = (blocks, verseLines) => {
  const items = [];
  blocks.forEach(([source, ...parts]) => {
    const kind = source === 'r' ? 'q' : source; // second-level poetry is not indented
    if (kind !== 'q') { items.push({ kind, parts }); return; }
    (verseLines ? splitVerses(parts) : [parts]).forEach((line) => {
      const last = items[items.length - 1];
      if (last?.kind === 'q' && !Array.isArray(line[0])) last.lines.push(line); else items.push({ kind, lines: [line] });
    });
  });
  return items;
};

const Verse = ({ lines }) => (
  <div className="bible-verse">{lines.map((line, i) => <div key={i} className="bible-q"><Parts parts={line} /></div>)}</div>
);

const Item = ({ item: { kind, parts, lines }, verseLines }) => {
  if (kind === 'b') return <div className="bible-b" />;
  if (kind === 'q') return <Verse lines={lines} />;
  if (kind === 'p' && verseLines) return <div className="bible-p">{splitVerses(parts).map((verse, i) => <Verse key={i} lines={[verse]} />)}</div>;
  const Tag = kind === 'h' ? 'h2' : 'p';
  return <Tag className={`bible-${kind}`}><Parts parts={parts} /></Tag>;
};

const Turn = ({ to, label, icon: Icon }) => (to
  ? <Link to={to} className="bible-turn" aria-label={label}><Icon size={22} /></Link>
  : <span className="bible-turn is-off" aria-hidden="true"><Icon size={22} /></span>);

const Reader = ({ book, chapter }) => {
  const [sheet, setSheet] = useState(null); // 'place' | 'version'
  const [params, setParams] = useSearchParams();
  const byId = (id) => VERSIONS.find((v) => v.id === id);
  const fallback = VERSIONS.find((v) => !v.youversionId);
  const [youversionDown, setYouversionDown] = useState(false);
  const chosen = byId(params.get('v')) || byId(rememberedVersion());
  const version = chosen || (youversionDown ? fallback : VERSIONS[0]);
  const { key, blocks, html, credit, version: shownVersion, failed, isCurrent, retry } = useChapter(version, book, chapter);
  const showError = failed && isCurrent;

  // A visitor who never picked a version gets one stored on this site instead of an error.
  useEffect(() => { if (showError && !chosen && version.youversionId) setYouversionDown(true); }, [showError, chosen, version]);

  const query = params.get('v') ? `?v=${version.id}` : '';
  const pathTo = (place) => `/bible/${place.book.slug}/${place.chapter}${query}`;
  const pickVersion = (id) => {
    rememberVersion(id);
    setParams({ v: id }, { replace: true });
  };
  const nameOf = (b) => bookName(version, b);
  const previous = neighbour(book, chapter, -1);
  const next = neighbour(book, chapter, 1);
  // Once this chapter is on screen, fetch the one people usually turn to next.
  const ready = isCurrent && !failed;
  const nextPath = next && `${next.book.code}/${next.chapter}`;
  useEffect(() => {
    if (!ready || !nextPath || navigator.connection?.saveData) return undefined;
    const after = neighbour(book, chapter, 1);
    const id = setTimeout(() => loadChapter(version, after.book, after.chapter).catch(() => {}), 1200); // tried again when opened
    return () => clearTimeout(id);
  }, [ready, nextPath, version, book, chapter]);
  const closeSheet = () => setSheet(null);
  const turnLabel = (word, place) => place && `${word}: ${place.book.name} ${place.chapter}`;

  return (
    <section className="bible">
      <nav className="bible-top" aria-label="Bible">
        <div className="bible-bar">
          <Turn to={previous && pathTo(previous)} label={turnLabel('Previous chapter', previous)} icon={ChevronLeft} />
          <button type="button" className={`bible-place ${nameOf(book).length > 8 ? 'is-long' : ''}`} lang={version.lang} onClick={() => setSheet('place')} aria-haspopup="dialog" aria-label={`${book.name} ${chapter}. Choose a book and chapter`}>
            <span>{nameOf(book).replace(/^(\d) /, '$1\u00a0')}</span> {chapter} <ChevronDown size={18} aria-hidden="true" />
          </button>
          <button type="button" className="bible-version" lang={version.lang} onClick={() => setSheet('version')} aria-haspopup="dialog" aria-label={`${version.language || version.label}. Choose a version`}>
            {version.label} <ChevronDown size={18} aria-hidden="true" />
          </button>
          <Turn to={next && pathTo(next)} label={turnLabel('Next chapter', next)} icon={ChevronRight} />
        </div>
      </nav>

      <h1 className="bible-title" lang={version.lang}><span>{nameOf(book)}</span> <strong>{chapter}</strong></h1>

      {showError && (
        <Empty
          icon={WifiOff}
          title="This chapter didn’t load"
          body="Please check your connection and try again."
          action={(
            <div className="bible-retry">
              <button type="button" className="btn btn-solid" onClick={retry}><span className="btn-label">Try again</span></button>
              {version.youversionId && (
                <button type="button" className="btn btn-ghost" onClick={() => pickVersion(fallback.id)}><span className="btn-label">Read in {fallback.label}</span></button>
              )}
            </div>
          )}
        />
      )}
      {!shownVersion && !showError && <Loading label="Opening the Bible" />}
      {shownVersion && (
        <article className="bible-page" lang={shownVersion.lang} aria-busy={!isCurrent}>
          {html ? <Passage key={key} html={html} /> : toItems(blocks, shownVersion.verseLines).map((item, i) => <Item key={i} item={item} verseLines={shownVersion.verseLines} />)}
          <footer className="bible-credit" lang="en">
            {credit}
            {shownVersion.license && <> <a href={shownVersion.license.href} target="_blank" rel="noopener noreferrer">{shownVersion.license.label}</a>. {shownVersion.license.changes}</>}
            {shownVersion.publisher && <><br /><a href={shownVersion.publisher.href} target="_blank" rel="noopener noreferrer">{shownVersion.publisher.label}</a></>}
          </footer>
        </article>
      )}

      <PlaceSheet open={sheet === 'place'} onClose={closeSheet} version={version} book={book} chapter={chapter} pathTo={pathTo} />
      <VersionSheet open={sheet === 'version'} onClose={closeSheet} version={version} onPick={pickVersion} />
    </section>
  );
};

export default function Bible() {
  const { book: slug, chapter } = useParams();
  const place = slug ? findPlace(slug, chapter) : START;
  const title = slug && place && `${place.book.name} ${place.chapter}`;

  useEffect(() => {
    if (!title) return; // /bible itself is in PAGES
    applyPageMeta({
      path: `/bible/${slug}/${chapter || 1}`,
      title: `${title} | Read the Bible | ${CHURCH.name} Oman`,
      description: `Read ${title} in English, Malayalam, Hindi or Tamil with ${CHURCH.long}, Oman.`,
    });
  }, [title, slug, chapter]);

  if (!place) return <Navigate to="/bible" replace />;
  return <Reader {...place} />;
}
