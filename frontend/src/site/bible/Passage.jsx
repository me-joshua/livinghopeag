import React, { useMemo, useState } from 'react';

/* Shows a chapter from YouVersion. The NIV may only be shown with its wording unchanged and its
   footnotes available. Only a chapter label ("Psalm 1") with no footnote is left out: the page title says it.
   The HTML is rebuilt as React elements, never inserted as raw HTML. */

const TABLE = { TABLE: 'table', TBODY: 'tbody', THEAD: 'thead', TR: 'tr', TD: 'td', TH: 'th' };

/* The NIV marks some ordinary paragraphs as list items (the days in Genesis 1, the Ten Commandments).
   A run of long items is prose; a run of short ones, such as a family line, is a real list. */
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
  if (el.matches('.q2, .q3, .q4, .qr')) return 'r';
  if (el.matches('.q, .q1, .qc')) return 'q';
  return 'p';
};

const Note = ({ letter, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="bible-note" aria-expanded={open} aria-label={`Footnote ${letter}`} onClick={() => setOpen((v) => !v)}>{letter}</button>
      {open && <span className="bible-note-text">{children}</span>}
    </>
  );
};

const build = (html) => {
  let notes = 0;
  const childrenOf = (node) => [...node.childNodes].map(convert);
  const convert = (node, key) => {
    if (node.nodeType === 3) return node.previousSibling?.matches?.('.yv-vlbl') ? node.textContent.trimStart() : node.textContent;
    if (node.nodeType !== 1 || node.matches('script, style, .yv-v')) return null;
    if (node.matches('.cl') && !node.querySelector('.yv-n')) return null;
    if (node.matches('.yv-vlbl')) return <sup key={key}>{node.textContent}{'\u00a0'}</sup>;
    if (node.matches('.yv-n')) {
      const letter = String.fromCharCode(97 + (notes % 26));
      notes += 1;
      return <Note key={key} letter={letter}>{childrenOf(node)}</Note>;
    }
    if (TABLE[node.tagName]) return React.createElement(TABLE[node.tagName], { key }, childrenOf(node));
    if (!node.matches('div, p')) return <span key={key} data-style={node.classList[0]}>{childrenOf(node)}</span>;
    if (node.querySelector('div, p, table')) return <React.Fragment key={key}>{childrenOf(node)}</React.Fragment>;
    const kind = kindOf(node);
    const style = kind === 'l' ? { '--level': Number(node.classList[0].slice(2)) || 1 } : undefined; // li2 is one step in
    return React.createElement(kind === 'h' ? 'h2' : 'div', { key, className: `bible-${kind}`, style }, childrenOf(node));
  };
  return childrenOf(new DOMParser().parseFromString(html, 'text/html').body);
};

export default function Passage({ html }) {
  return useMemo(() => build(html), [html]);
}
