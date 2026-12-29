import { useEffect, useState } from 'react';

const drafts = new Map();

/** useState that survives moving to another page and back, so a half-written form is not lost. */
export const useDraft = (key, initial) => {
  const [value, setValue] = useState(() => (drafts.has(key) ? drafts.get(key) : initial));
  useEffect(() => { drafts.set(key, value); }, [key, value]);
  return [value, setValue];
};
