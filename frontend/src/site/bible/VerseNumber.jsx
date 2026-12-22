import React from 'react';

/* A verse number that starts a line hangs in the margin, so the words of every line share one left edge.
   Any other number is tied to the words around it (no-break spaces), so it never starts a wrapped line.
   A joined number ("17-18") may break after its hyphen, to fit a phone's margin. */
export default function VerseNumber({ children, startsLine }) {
  return <sup className={startsLine ? 'is-hung' : undefined}>{String(children).replace(/[-–]/, '$&\u200b')}{'\u00a0'}</sup>;
}
