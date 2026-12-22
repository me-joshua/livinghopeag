import React, { useMemo, useState } from 'react';
import VerseNumber from './VerseNumber';

/* Shows a chapter from YouVersion. The NIV may only be shown with its wording unchanged and its
   footnotes available. Only a chapter label ("Psalm 1") with no footnote is left out: the page title says it.
   The HTML is rebuilt as React elements, never inserted as raw HTML. */

const TABLE = { TABLE: 'table', TBODY: 'tbody', THEAD: 'thead', TR: 'tr', TD: 'td', TH: 'th' };

/* The NIV marks some ordinary paragraphs as list items (the days in Genesis 1, the Ten Commandments).
   A run of long items is prose; a run of short ones, such as a family line, is a real list. */
const POETRY = '.q, .q1, .q2, .q3, .q4, .qc, .qr';
const isListItem = (el) => Boolean(el?.matches('.li, .li1, .li2, .li3, .li4'));
const lengthOf = (el) => [...el.querySelectorAll('.yv-n')].reduce((n, note) => n - note.textContent.length, el.textContent.length);
const isProse = (el) => {
  let item = el;
  while (isListItem(item.previousElementSibling)) item = item.previousElementSibling;
  let items = 0;
  let length = 0;
  for (; isListItem(item); item = item.nextElementSibling) { items += 1; length += lengthOf(item); }
  return length / items > 100;
};

const kindOf = (el) => {
  if (isListItem(el)) return isProse(el) ? 'p' : 'l';
  if (el.matches('.r, .mr, .sr')) return 'x'; // parallel passages
  if (el.matches('.yv-h, .qa')) return 'h';
  if (el.matches('.d, .sp')) return 'd';
  if (el.matches('.b')) return 'b';
  if (el.matches(POETRY)) return 'q';
  return 'p';
};

const Note = ({ letter, children }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen((v) => !v);
  const onKeyDown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } };
  // Not a <button>: browsers let a line break before one, which would push the letter away from its word.
  return (
    <>
      {'\u2060'}
      <span role="button" tabIndex={0} className="bible-note" aria-expanded={open} aria-label={`Footnote ${letter}`} onClick={toggle} onKeyDown={onKeyDown}>{letter}</span>
      {open && <span className="bible-note-text">{children}</span>}
    </>
  );
};

const NOT_WORDS = '.yv-n, .yv-vlbl';

/** The verse number that starts this line, if there is one. */
const startingNumber = (line) => {
  const label = line.querySelector('.yv-vlbl');
  return label && line.textContent.trim().startsWith(label.textContent.trim()) ? label : null;
};

const endsWithDash = (verse) => {
  const words = verse.cloneNode(true);
  words.querySelectorAll('.yv-n').forEach((note) => note.remove());
  return words.textContent.trim().endsWith('—');
};

/** Groups the lines of a poem by verse: phones show the lines one under another, wider screens run them on. */
const groupVerses = (body) => {
  body.querySelectorAll(POETRY).forEach((line) => {
    const before = line.previousElementSibling;
    if (before?.matches('.verse') && !startingNumber(line)) { before.append(endsWithDash(before) ? '' : ' ', line); return; }
    const verse = document.createElement('div');
    verse.className = 'verse';
    line.replaceWith(verse);
    verse.append(line);
  });
  return body;
};

/** Keeps the words of every line on the left edge: no line may start with a verse number or a footnote letter. */
const tidyLineStarts = (body) => {
  const texts = document.createTreeWalker(body, window.NodeFilter.SHOW_TEXT);
  let previous = null;
  while (texts.nextNode()) {
    const node = texts.currentNode;
    // A no-break space before a number or a letter ties it to the text before it.
    if (previous && node.parentElement.closest(NOT_WORDS)) previous.data = previous.data.replace(/\s+$/, '\u00a0');
    if (!node.parentElement.closest('.yv-n')) previous = node;
  }
  // A footnote about the whole chapter comes before its first word. Its letter goes just after that word.
  body.querySelectorAll('.yv-n').forEach((note) => {
    const words = document.createTreeWalker(note.closest('div, p, td, th'), window.NodeFilter.SHOW_TEXT, (t) => (
      t.data.trim() && !t.parentElement.closest(NOT_WORDS) ? window.NodeFilter.FILTER_ACCEPT : window.NodeFilter.FILTER_SKIP));
    const start = words.nextNode();
    if (!start || !(note.compareDocumentPosition(start) & window.Node.DOCUMENT_POSITION_FOLLOWING)) return;
    start.splitText(start.data.match(/^\s*\S+/)[0].length).before(note);
  });
  return body;
};

const build = (html) => {
  let notes = 0;
  let first = null; // the verse number that starts the current line
  const childrenOf = (node) => [...node.childNodes].map(convert);
  const convert = (node, key) => {
    if (node.nodeType === 3) return node.previousSibling?.matches?.('.yv-vlbl') ? node.textContent.trimStart() : node.textContent;
    if (node.nodeType !== 1 || node.matches('script, style, .yv-v')) return null;
    if (node.matches('.cl') && !node.querySelector('.yv-n')) return null;
    if (node.matches('.yv-vlbl')) return <VerseNumber key={key} startsLine={node === first}>{node.textContent.trim()}</VerseNumber>;
    if (node.matches('.yv-n')) {
      const letter = String.fromCharCode(97 + (notes % 26));
      notes += 1;
      return <Note key={key} letter={letter}>{childrenOf(node)}</Note>;
    }
    if (node.matches('.verse')) return <div key={key} className="bible-verse">{childrenOf(node)}</div>;
    if (node.matches('div, p, td, th') && !node.querySelector('div, p, table')) first = startingNumber(node);
    if (TABLE[node.tagName]) return React.createElement(TABLE[node.tagName], { key }, childrenOf(node));
    if (!node.matches('div, p')) return <span key={key} data-style={node.classList[0]}>{childrenOf(node)}</span>;
    if (node.querySelector('div, p, table')) return <React.Fragment key={key}>{childrenOf(node)}</React.Fragment>;
    const kind = kindOf(node);
    return React.createElement(kind === 'h' ? 'h2' : 'div', { key, className: `bible-${kind}` }, childrenOf(node));
  };
  return childrenOf(groupVerses(tidyLineStarts(new DOMParser().parseFromString(html, 'text/html').body)));
};

export default function Passage({ html }) {
  return useMemo(() => build(html), [html]);
}
