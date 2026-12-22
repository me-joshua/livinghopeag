import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, WifiOff } from 'lucide-react';
import { Empty, Eyebrow, Loading } from '../ui/motion';
import { BOOKS, NT_START } from '../bible/books';
import { VERSIONS, bookName, loadChapter } from '../bible/versions';
import { CHURCH } from '../content';
import { applyPageMeta } from '../seo';
import Passage from '../bible/Passage';
import '../bible/bible.css';

const START = { slug: 'john', chapter: 1 };

/* The visitor's chosen version and last chapter, kept on their own device. */
const KEY = 'lhag-bible';
const remembered = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const remember = (changes) => {
  try { localStorage.setItem(KEY, JSON.stringify({ ...remembered(), ...changes })); } catch { /* storage blocked */ }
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

const Picker = ({ label, className, children, ...rest }) => (
  <span className={`bible-pick ${className}`}>
    <select aria-label={label} {...rest}>{children}</select>
    <ChevronDown size={16} aria-hidden="true" />
  </span>
);

const Block = ({ block: [kind, ...parts] }) => {
  if (kind === 'b') return <div className="bible-b" />;
  const Tag = kind === 'h' ? 'h2' : 'p';
  return (
    <Tag className={`bible-${kind}`}>
      {parts.map((part, i) => (Array.isArray(part)
        ? <React.Fragment key={i}><sup>{part[0]}</sup>{'\u00a0'}{part[1]} </React.Fragment>
        : <React.Fragment key={i}>{part} </React.Fragment>))}
    </Tag>
  );
};

const Reader = ({ book, chapter }) => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const byId = (id) => VERSIONS.find((v) => v.id === id);
  const fallback = VERSIONS.find((v) => !v.youversionId);
  const [youversionDown, setYouversionDown] = useState(false);
  const chosen = byId(params.get('v')) || byId(remembered().version);
  const version = chosen || (youversionDown ? fallback : VERSIONS[0]);
  const { key, blocks, html, credit, version: shownVersion, failed, isCurrent, retry } = useChapter(version, book, chapter);
  const showError = failed && isCurrent;

  // A visitor who never picked a version gets one stored on this site instead of an error.
  useEffect(() => { if (showError && !chosen && version.youversionId) setYouversionDown(true); }, [showError, chosen, version]);

  useEffect(() => { remember({ slug: book.slug, chapter }); }, [book, chapter]);

  const query = params.get('v') ? `?v=${version.id}` : '';
  const pathTo = (place) => `/bible/${place.book.slug}/${place.chapter}${query}`;
  const pickVersion = (id) => {
    remember({ version: id });
    setParams({ v: id }, { replace: true });
  };
  const nameOf = (b) => bookName(version, b);
  const previous = neighbour(book, chapter, -1);
  const next = neighbour(book, chapter, 1);
  const option = (b) => <option key={b.code} value={b.slug}>{nameOf(b)}</option>;

  return (
    <section className="bible container">
      <header className="bible-head">
        <Eyebrow>Read the Bible</Eyebrow>
        <h1 lang={version.lang}>{nameOf(book)} {chapter}</h1>
        <p lang={version.lang}>{version.name}</p>
      </header>

      <div className="bible-bar" role="group" aria-label="Choose what to read">
        <Picker label="Book" className="is-book" value={book.slug} lang={version.lang} onChange={(e) => navigate(`/bible/${e.target.value}/1${query}`)}>
          <optgroup label="Old Testament">{BOOKS.slice(0, NT_START).map(option)}</optgroup>
          <optgroup label="New Testament">{BOOKS.slice(NT_START).map(option)}</optgroup>
        </Picker>
        <Picker label="Chapter" className="is-chapter" value={chapter} onChange={(e) => navigate(pathTo({ book, chapter: e.target.value }))}>
          {Array.from({ length: book.chapters }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </Picker>
        <Picker label="Version" className="is-version" value={version.id} onChange={(e) => pickVersion(e.target.value)}>
          {VERSIONS.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </Picker>
      </div>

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
          {html ? <Passage key={key} html={html} /> : blocks.map((b, i) => <Block key={i} block={b} />)}
          <footer className="bible-credit" lang="en">
            {credit}
            {shownVersion.license && <> <a href={shownVersion.license.href} target="_blank" rel="noopener noreferrer">{shownVersion.license.label}</a>. {shownVersion.license.changes}</>}
            {shownVersion.publisher && <><br /><a href={shownVersion.publisher.href} target="_blank" rel="noopener noreferrer">{shownVersion.publisher.label}</a></>}
          </footer>
        </article>
      )}

      <nav className="bible-turn" aria-label="Chapters" lang={version.lang}>
        {previous && <Link to={pathTo(previous)} rel="prev"><ArrowLeft size={18} /> {nameOf(previous.book)} {previous.chapter}</Link>}
        {next && <Link to={pathTo(next)} rel="next" className="is-next">{nameOf(next.book)} {next.chapter} <ArrowRight size={18} /></Link>}
      </nav>
    </section>
  );
};

export default function Bible() {
  const { book: slug, chapter } = useParams();
  const last = remembered();
  const place = slug ? findPlace(slug, chapter) : findPlace(last.slug, last.chapter) || findPlace(START.slug, START.chapter);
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
